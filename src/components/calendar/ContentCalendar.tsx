'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  startOfWeek,
  endOfWeek,
  getDay,
} from 'date-fns';
import { ChevronLeft, ChevronRight, X, CalendarClock, List, Clock, RotateCcw } from 'lucide-react';
import { clsx } from 'clsx';
import { ContentDraft } from '@/types';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Button } from '@/components/ui/Button';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CALENDAR_STATUSES = new Set(['Approved', 'Scheduled', 'Published']);
const PIPELINE_STATUSES = new Set(['Draft', 'In Review', 'Changes Requested', 'Idea']);

const statusColors: Record<string, string> = {
  Idea: 'bg-slate-200 text-slate-700',
  Draft: 'bg-blue-100 text-blue-800',
  'In Review': 'bg-amber-100 text-amber-800',
  'Changes Requested': 'bg-rose-100 text-rose-700',
  'Pending Review': 'bg-amber-100 text-amber-800',
  Approved: 'bg-green-100 text-green-800',
  Scheduled: 'bg-purple-100 text-purple-800',
  Published: 'bg-emerald-100 text-emerald-800',
};

type CalendarView = 'month' | 'week';

interface RescheduleState {
  draft: ContentDraft;
  newDate: string;
}

interface ContentCalendarProps {
  drafts: ContentDraft[];
  onReschedule?: (id: string, scheduledAt: string | undefined) => void;
}

export function ContentCalendar({ drafts, onReschedule }: ContentCalendarProps) {
  const [view, setView] = useState<CalendarView>('month');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [rescheduling, setRescheduling] = useState<RescheduleState | null>(null);
  const router = useRouter();

  // Calendar: only Approved/Scheduled/Published with a date
  const scheduledDrafts = drafts.filter(
    (d) => d.scheduledAt && CALENDAR_STATUSES.has(d.status)
  );

  // Pipeline: items without a date, or still in draft/review stages
  const pipelineDrafts = drafts
    .filter((d) => PIPELINE_STATUSES.has(d.status))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 12);

  // Month helpers
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startOffset = getDay(monthStart);

  // Week helpers
  const weekStart = startOfWeek(currentWeek);
  const weekEnd = endOfWeek(currentWeek);
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const getDraftsForDay = (day: Date) =>
    scheduledDrafts.filter(
      (d) => d.scheduledAt && isSameDay(new Date(d.scheduledAt), day)
    );

  const upcomingDrafts = scheduledDrafts
    .filter((d) => d.scheduledAt && new Date(d.scheduledAt) >= new Date())
    .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime())
    .slice(0, 8);

  const handleDraftClick = (d: ContentDraft) => {
    if (onReschedule) {
      setRescheduling({
        draft: d,
        newDate: d.scheduledAt ? new Date(d.scheduledAt).toISOString().slice(0, 16) : '',
      });
    } else {
      router.push(`/editor/${d.id}`);
    }
  };

  const handleSaveReschedule = () => {
    if (!rescheduling || !onReschedule) return;
    onReschedule(
      rescheduling.draft.id,
      rescheduling.newDate ? new Date(rescheduling.newDate).toISOString() : undefined
    );
    setRescheduling(null);
  };

  const periodLabel =
    view === 'month'
      ? format(currentMonth, 'MMMM yyyy')
      : `${format(weekStart, 'MMM d')} – ${format(weekEnd, 'MMM d, yyyy')}`;

  const handlePrev = () => {
    if (view === 'month') setCurrentMonth((m) => subMonths(m, 1));
    else setCurrentWeek((w) => subWeeks(w, 1));
  };

  const handleNext = () => {
    if (view === 'month') setCurrentMonth((m) => addMonths(m, 1));
    else setCurrentWeek((w) => addWeeks(w, 1));
  };

  const handleToday = () => {
    const now = new Date();
    setCurrentMonth(now);
    setCurrentWeek(now);
  };

  return (
    <div className="space-y-6">
      {/* Reschedule modal */}
      {rescheduling && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-6 w-full max-w-sm mx-4">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <CalendarClock className="w-4 h-4 text-indigo-500" />
                  Reschedule Post
                </p>
                <p className="text-xs text-slate-500 mt-1 truncate max-w-[220px]">
                  {rescheduling.draft.topic}
                </p>
              </div>
              <button
                onClick={() => setRescheduling(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="datetime-local"
              value={rescheduling.newDate}
              onChange={(e) =>
                setRescheduling((r) => (r ? { ...r, newDate: e.target.value } : r))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setRescheduling(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSaveReschedule}>
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Calendar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Nav bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 flex-wrap gap-3">
          <h2 className="text-base font-semibold text-slate-900">{periodLabel}</h2>
          <div className="flex items-center gap-2 flex-wrap">
            {/* View toggle */}
            <div className="flex bg-slate-100 rounded-lg p-0.5">
              <button
                onClick={() => setView('month')}
                className={clsx(
                  'px-3 py-1 text-xs font-medium rounded-md transition-colors',
                  view === 'month'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                )}
              >
                Month
              </button>
              <button
                onClick={() => setView('week')}
                className={clsx(
                  'px-3 py-1 text-xs font-medium rounded-md transition-colors',
                  view === 'week'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                )}
              >
                Week
              </button>
            </div>
            {/* Navigation */}
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrev}
                className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-slate-500" />
              </button>
              <button
                onClick={handleToday}
                className="px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Today
              </button>
              <button
                onClick={handleNext}
                className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-slate-100">
          {DAYS.map((d) => (
            <div
              key={d}
              className="py-2.5 text-center text-xs font-semibold text-slate-400 uppercase tracking-wide"
            >
              <span className="hidden sm:inline">{d}</span>
              <span className="sm:hidden">{d[0]}</span>
            </div>
          ))}
        </div>

        {/* Month view */}
        {view === 'month' && (
          <div className="grid grid-cols-7">
            {Array.from({ length: startOffset }).map((_, i) => (
              <div
                key={`off-${i}`}
                className="min-h-[90px] border-b border-r border-slate-50 bg-slate-50/50"
              />
            ))}
            {monthDays.map((day, i) => {
              const draftsOnDay = getDraftsForDay(day);
              const isLast = (startOffset + i + 1) % 7 === 0;
              return (
                <div
                  key={day.toISOString()}
                  className={clsx(
                    'min-h-[90px] p-1.5 border-b border-slate-100 transition-colors',
                    !isLast && 'border-r',
                    isToday(day) && 'bg-indigo-50/60'
                  )}
                >
                  <div
                    className={clsx(
                      'w-6 h-6 flex items-center justify-center rounded-full text-xs font-medium mb-1',
                      isToday(day) ? 'bg-indigo-600 text-white' : 'text-slate-600'
                    )}
                  >
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-0.5">
                    {draftsOnDay.slice(0, 3).map((d) => (
                      <button
                        key={d.id}
                        onClick={() => handleDraftClick(d)}
                        className={clsx(
                          'w-full text-left text-xs px-1.5 py-0.5 rounded font-medium transition-opacity hover:opacity-80',
                          statusColors[d.status]
                        )}
                        title={onReschedule ? `${d.topic} — click to reschedule` : d.topic}
                      >
                        <span className="block truncate">{d.topic}</span>
                        {d.campaignName && (
                          <span className="block truncate opacity-70 text-[10px]">{d.campaignName}</span>
                        )}
                      </button>
                    ))}
                    {draftsOnDay.length > 3 && (
                      <p className="text-xs text-slate-400 pl-1">
                        +{draftsOnDay.length - 3} more
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Week view */}
        {view === 'week' && (
          <div className="grid grid-cols-7 divide-x divide-slate-100">
            {weekDays.map((day) => {
              const draftsOnDay = getDraftsForDay(day);
              return (
                <div
                  key={day.toISOString()}
                  className={clsx(
                    'min-h-[240px] p-1.5 sm:p-2',
                    isToday(day) && 'bg-indigo-50/60'
                  )}
                >
                  <div
                    className={clsx(
                      'w-7 h-7 flex items-center justify-center rounded-full text-sm font-semibold mb-2 mx-auto',
                      isToday(day) ? 'bg-indigo-600 text-white' : 'text-slate-600'
                    )}
                  >
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-1">
                    {draftsOnDay.map((d) => (
                      <button
                        key={d.id}
                        onClick={() => handleDraftClick(d)}
                        className={clsx(
                          'w-full text-left text-xs px-1.5 py-1.5 rounded-lg font-medium transition-opacity hover:opacity-80',
                          statusColors[d.status]
                        )}
                        title={onReschedule ? `${d.topic} — click to reschedule` : d.topic}
                      >
                        <p className="truncate">{d.topic}</p>
                        {d.campaignName && (
                          <p className="text-[10px] opacity-70 truncate">{d.campaignName}</p>
                        )}
                        {d.scheduledAt && (
                          <p className="text-[10px] opacity-60 mt-0.5">
                            {format(new Date(d.scheduledAt), 'h:mm a')}
                          </p>
                        )}
                      </button>
                    ))}
                    {draftsOnDay.length === 0 && (
                      <p className="text-xs text-slate-300 text-center pt-6">–</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {onReschedule && (
        <p className="text-xs text-slate-400 text-center">
          Click any scheduled post to reschedule it.
        </p>
      )}

      {/* Content Pipeline */}
      {pipelineDrafts.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-1 flex items-center gap-2">
            <List className="w-4 h-4 text-slate-400" />
            Content Pipeline
            <span className="text-xs text-slate-400 font-normal ml-1">— drafts not yet approved for publishing</span>
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Approve a draft to have it appear in the calendar above.
          </p>
          <div className="space-y-2">
            {pipelineDrafts.map((d) => {
              const openComments = (d.reviewerComments ?? []).filter((c) => !c.resolved).length;
              return (
                <div
                  key={d.id}
                  onClick={() => router.push(`/editor/${d.id}`)}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors border border-slate-100"
                >
                  <div className={clsx('w-2 h-8 rounded-full shrink-0', statusColors[d.status]?.split(' ')[0] ?? 'bg-slate-200')} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{d.topic}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{d.platform} · {d.goal}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {openComments > 0 && (
                      <span className="flex items-center gap-0.5 text-xs text-rose-500">
                        <Clock className="w-3 h-3" />
                        {openComments}
                      </span>
                    )}
                    <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium', statusColors[d.status])}>
                      {d.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Upcoming list */}
      {upcomingDrafts.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">
            Upcoming Scheduled Content
          </h3>
          <div className="space-y-3">
            {upcomingDrafts.map((d) => (
              <div
                key={d.id}
                onClick={() => router.push(`/editor/${d.id}`)}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
              >
                <div className="text-center min-w-[44px]">
                  <p className="text-lg font-bold text-indigo-600 leading-none">
                    {format(new Date(d.scheduledAt!), 'd')}
                  </p>
                  <p className="text-xs text-slate-400 uppercase">
                    {format(new Date(d.scheduledAt!), 'MMM')}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {d.topic}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-slate-400">{d.platform}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs text-slate-400">
                      {format(new Date(d.scheduledAt!), 'h:mm a')}
                    </span>
                  </div>
                </div>
                <StatusBadge status={d.status} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
