'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import {
  Plus,
  Search,
  Trash2,
  Edit2,
  FileText,
  Lightbulb,
  CheckCircle,
  Clock,
  BarChart2,
  Calendar,
  ArrowRight,
  AlertCircle,
  RotateCcw,
  MessageSquare,
  Tag,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { PlatformBadge } from '@/components/dashboard/PlatformBadge';
import { ContentDraft, ContentStatus, Platform, ContentGoal } from '@/types';
import { getAllDrafts, deleteDraft, seedSampleData, updateDraftStatus, getCampaignSummary, CampaignSummaryItem, getPerformanceMetrics } from '@/lib/storage';
import { getCampaignTemplates } from '@/lib/campaignTemplates';
import { getFreshContentOpportunities, getTodaySignals } from '@/lib/trendStore';

const STATUSES: ContentStatus[] = ['Idea', 'Draft', 'In Review', 'Changes Requested', 'Approved', 'Scheduled', 'Published'];
const PLATFORMS: Platform[] = ['LinkedIn', 'Facebook', 'Instagram', 'Xiaohongshu'];

const statusMeta = [
  { status: 'Idea' as ContentStatus, icon: Lightbulb, color: 'text-slate-500', bg: 'bg-slate-100', border: 'border-slate-200' },
  { status: 'Draft' as ContentStatus, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
  { status: 'In Review' as ContentStatus, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
  { status: 'Changes Requested' as ContentStatus, icon: RotateCcw, color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-100' },
  { status: 'Approved' as ContentStatus, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100' },
  { status: 'Scheduled' as ContentStatus, icon: BarChart2, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100' },
  { status: 'Published' as ContentStatus, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
] as const;

const platformColors: Record<Platform, string> = {
  LinkedIn: 'bg-blue-600',
  Facebook: 'bg-indigo-600',
  Instagram: 'bg-pink-500',
  Xiaohongshu: 'bg-red-500',
};

const goalColors: Record<ContentGoal, string> = {
  Awareness: 'bg-slate-400',
  'Lead Generation': 'bg-indigo-500',
  'Employer Branding': 'bg-purple-500',
  'Jobseeker Education': 'bg-amber-500',
  'Recruitment Marketing': 'bg-emerald-500',
};

export default function DashboardPage() {
  const router = useRouter();
  const [drafts, setDrafts] = useState<ContentDraft[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPlatform, setFilterPlatform] = useState('');
  const [filterCampaign, setFilterCampaign] = useState('');
  const [campaignSummary, setCampaignSummary] = useState<CampaignSummaryItem[]>([]);

  const load = () => {
    seedSampleData();
    const allDrafts = getAllDrafts();
    setDrafts(allDrafts);
    setCampaignSummary(getCampaignSummary());
  };

  useEffect(() => { load(); }, []);

  const inReview = drafts.filter((d) => d.status === 'In Review');
  const changesRequested = drafts.filter((d) => d.status === 'Changes Requested');
  const approvedReady = drafts.filter((d) => d.status === 'Approved');
  const scheduledPosts = drafts.filter((d) => d.status === 'Scheduled');
  const thisMonth = new Date().getMonth();
  const thisYear = new Date().getFullYear();
  const publishedThisMonth = drafts.filter((d) => {
    if (d.status !== 'Published') return false;
    const pub = d.publishedAt ?? d.updatedAt;
    const date = new Date(pub);
    return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
  });
  const needsAttention = inReview.length + changesRequested.length;
  const total = drafts.length;

  const filtered = drafts.filter((d) => {
    const matchSearch = !search ||
      d.topic.toLowerCase().includes(search.toLowerCase()) ||
      d.audience.toLowerCase().includes(search.toLowerCase()) ||
      d.campaign.toLowerCase().includes(search.toLowerCase()) ||
      (d.campaignName ?? '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || d.status === filterStatus;
    const matchPlatform = !filterPlatform || d.platform === filterPlatform;
    const matchCampaign = !filterCampaign || d.campaignName === filterCampaign;
    return matchSearch && matchStatus && matchPlatform && matchCampaign;
  });

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const handleDelete = (id: string) => {
    if (!confirm('Delete this draft?')) return;
    deleteDraft(id);
    load();
  };

  const handleStatusChange = (id: string, status: ContentStatus) => {
    updateDraftStatus(id, status);
    load();
  };

  // Platform breakdown
  const platformCounts = PLATFORMS.map((p) => ({
    platform: p,
    count: drafts.filter((d) => d.platform === p).length,
  }));

  // Goal breakdown
  const goals: ContentGoal[] = ['Awareness', 'Lead Generation', 'Employer Branding', 'Jobseeker Education', 'Recruitment Marketing'];
  const goalCounts = goals.map((g) => ({
    goal: g,
    count: drafts.filter((d) => d.goal === g).length,
  }));

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card
          hover
          className="border-indigo-100 bg-gradient-to-br from-indigo-50 to-white"
          onClick={() => router.push('/ideas')}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shrink-0">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900">Create New Content</p>
              <p className="text-xs text-slate-500">Generate angles with AI</p>
            </div>
            <ArrowRight className="w-4 h-4 text-indigo-400 shrink-0" />
          </div>
        </Card>

        <Card
          hover
          className={`border-amber-100 bg-gradient-to-br from-amber-50 to-white ${needsAttention === 0 ? 'opacity-60' : ''}`}
          onClick={() => setFilterStatus('In Review')}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shrink-0 relative">
              <AlertCircle className="w-5 h-5 text-white" />
              {needsAttention > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {needsAttention}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900">Needs Attention</p>
              <p className="text-xs text-slate-500">
                {needsAttention === 0
                  ? 'All clear'
                  : `${inReview.length} in review · ${changesRequested.length} changes needed`}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />
          </div>
        </Card>

        <Card
          hover
          className="border-purple-100 bg-gradient-to-br from-purple-50 to-white"
          onClick={() => router.push('/calendar')}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900">View Calendar</p>
              <p className="text-xs text-slate-500">
                {drafts.filter((d) => d.scheduledAt).length} posts scheduled
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-purple-400 shrink-0" />
          </div>
        </Card>
      </div>

      {/* Today's Top 3 Content Opportunities */}
      {(() => {
        const signals = getTodaySignals();
        if (signals.length === 0) return null;
        const topOpps = getFreshContentOpportunities().filter((o) => !o.usedAt).slice(0, 3);
        if (topOpps.length === 0) return null;
        return (
          <div className="bg-gradient-to-br from-indigo-50 to-slate-50 border border-indigo-100 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Today's Top Opportunities
              </p>
              <button
                onClick={() => router.push('/trends')}
                className="text-xs text-indigo-600 hover:underline flex items-center gap-1"
              >
                View all <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="grid sm:grid-cols-3 gap-2">
              {topOpps.map((opp) => {
                const signal = signals.find((s) => s.id === opp.signalId);
                return (
                  <div key={opp.id} className="bg-white rounded-lg border border-indigo-100 p-3 space-y-1.5">
                    <p className="text-xs font-semibold text-slate-700 leading-snug">{opp.title}</p>
                    <p className="text-xs text-slate-400 italic line-clamp-2">"{opp.hook}"</p>
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-xs text-slate-400 truncate">{signal?.sourceName}</span>
                      <button
                        onClick={() => {
                          const p = new URLSearchParams({ signal: opp.signalId, hook: opp.hook, topic: opp.title, whyNow: opp.whyNow });
                          if (opp.campaignId) p.set('campaign', opp.campaignId);
                          router.push(`/ideas?${p.toString()}`);
                        }}
                        className="text-xs font-medium text-indigo-600 hover:underline shrink-0 ml-1"
                      >
                        Generate →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Performance Snapshot */}
      {(() => {
        const published = drafts.filter((d) => d.status === 'Published');
        if (published.length === 0) return null;
        const perfMetrics = getPerformanceMetrics();
        const totalLeads = perfMetrics.reduce((s, m) => s + m.leads, 0);
        const totalClicks = perfMetrics.reduce((s, m) => s + m.linkClicks, 0);
        const missing = published.length - perfMetrics.filter((m) => published.some((d) => d.id === m.draftId)).length;
        return (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                <BarChart2 className="w-3.5 h-3.5" />
                Performance Snapshot
              </p>
              <button
                onClick={() => router.push('/performance')}
                className="text-xs text-indigo-600 hover:underline flex items-center gap-1"
              >
                View full report <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: 'Total Leads', value: totalLeads, color: 'text-green-700' },
                { label: 'Total Clicks', value: totalClicks, color: 'text-purple-700' },
                { label: 'Published Posts', value: published.length, color: 'text-slate-700' },
                { label: 'Missing Metrics', value: missing, color: missing > 0 ? 'text-amber-600' : 'text-slate-400' },
              ].map(({ label, value, color }) => (
                <div key={label} className="text-center">
                  <p className={`text-xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-tight">{label}</p>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Status Stats */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Content Pipeline — {total} total
          </p>
          {filterStatus && (
            <button className="text-xs text-indigo-600 hover:underline" onClick={() => setFilterStatus('')}>
              Clear filter
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {statusMeta.map(({ status, icon: Icon, color, bg, border }) => {
            const count = drafts.filter((d) => d.status === status).length;
            const active = filterStatus === status;
            return (
              <button
                key={status}
                onClick={() => setFilterStatus(active ? '' : status)}
                className={`rounded-xl border p-3 text-center transition-all ${active ? 'ring-2 ring-indigo-500 border-indigo-300 bg-indigo-50' : `${border} bg-white hover:border-indigo-200`}`}
              >
                <div className={`w-7 h-7 ${bg} rounded-lg flex items-center justify-center mx-auto mb-1.5`}>
                  <Icon className={`w-3.5 h-3.5 ${color}`} />
                </div>
                <p className="text-lg font-bold text-slate-900">{count}</p>
                <p className="text-xs text-slate-500 leading-tight">{status}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Review-focused stat row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'In Review', count: inReview.length, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100', filter: 'In Review' },
          { label: 'Changes Needed', count: changesRequested.length, color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-100', filter: 'Changes Requested' },
          { label: 'Ready to Schedule', count: approvedReady.length, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100', filter: 'Approved' },
          { label: 'Published This Month', count: publishedThisMonth.length, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100', filter: 'Published' },
        ].map(({ label, count, color, bg, border, filter: f }) => (
          <button
            key={label}
            onClick={() => setFilterStatus(filterStatus === f ? '' : f)}
            className={`rounded-xl border ${border} ${bg} p-3 text-left transition-all hover:ring-1 hover:ring-indigo-300 ${filterStatus === f ? 'ring-2 ring-indigo-500' : ''}`}
          >
            <p className={`text-2xl font-bold ${color}`}>{count}</p>
            <p className="text-xs text-slate-500 mt-0.5 leading-tight">{label}</p>
          </button>
        ))}
      </div>

      {/* Top campaigns + content gaps */}
      {campaignSummary.some((s) => s.total > 0) && (
        <div className="grid sm:grid-cols-2 gap-4">
          {/* Top 3 active campaigns */}
          <Card padding="sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5" />
              Top Campaigns
            </p>
            <div className="space-y-2">
              {[...campaignSummary]
                .filter((s) => s.total > 0)
                .sort((a, b) => b.total - a.total)
                .slice(0, 3)
                .map((s) => (
                  <div key={s.campaignId} className="flex items-center gap-2">
                    <button
                      onClick={() => setFilterCampaign(filterCampaign === s.campaignName ? '' : s.campaignName)}
                      className="flex items-center gap-2 flex-1 text-left group"
                    >
                      <div className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                      <span className="text-sm text-slate-700 truncate group-hover:text-indigo-600 transition-colors">{s.campaignName}</span>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full"
                          style={{ width: `${Math.min((s.total / Math.max(...campaignSummary.map((x) => x.total), 1)) * 100, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-500 w-4 text-right">{s.total}</span>
                    </div>
                  </div>
                ))}
            </div>
          </Card>

          {/* Content gaps */}
          <Card padding="sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              Content Gaps
            </p>
            <div className="space-y-1.5">
              {campaignSummary
                .filter((s) => s.gaps.length > 0)
                .slice(0, 4)
                .flatMap((s) => s.gaps.slice(0, 1).map((gap) => ({ name: s.campaignName, gap })))
                .map(({ name, gap }, i) => (
                  <div key={i} className="text-xs">
                    <span className="font-semibold text-slate-600">{name}:</span>{' '}
                    <span className="text-amber-600">{gap}</span>
                  </div>
                ))}
              {campaignSummary.every((s) => s.gaps.length === 0) && (
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> No gaps — all campaigns are active.
                </p>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Platform + Goal breakdown */}
      <div className="grid sm:grid-cols-2 gap-4">
        {/* Platform */}
        <Card padding="sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">By Platform</p>
          <div className="space-y-2">
            {platformCounts.map(({ platform, count }) => (
              <div key={platform} className="flex items-center gap-2">
                <button
                  onClick={() => setFilterPlatform(filterPlatform === platform ? '' : platform)}
                  className="flex items-center gap-2 flex-1 text-left group"
                >
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${platformColors[platform]}`} />
                  <span className="text-sm text-slate-700 group-hover:text-indigo-600 transition-colors">{platform}</span>
                </button>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${platformColors[platform]}`}
                      style={{ width: total > 0 ? `${(count / total) * 100}%` : '0%' }}
                    />
                  </div>
                  <span className="text-xs text-slate-500 w-4 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Goal */}
        <Card padding="sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">By Campaign Goal</p>
          <div className="space-y-2">
            {goalCounts.map(({ goal, count }) => (
              <div key={goal} className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${goalColors[goal]}`} />
                <span className="text-sm text-slate-700 flex-1 truncate">{goal}</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${goalColors[goal]}`}
                      style={{ width: total > 0 ? `${(count / total) * 100}%` : '0%' }}
                    />
                  </div>
                  <span className="text-xs text-slate-500 w-4 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick filter chips */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: 'All drafts', value: '' },
          { label: 'Pending review', value: 'In Review' },
          { label: 'Changes requested', value: 'Changes Requested' },
          { label: 'Ready to publish', value: 'Approved' },
          { label: 'Scheduled', value: 'Scheduled' },
        ].map(({ label, value }) => (
          <button
            key={label}
            onClick={() => setFilterStatus(value)}
            className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${
              filterStatus === value
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search topic, audience, or campaign..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search className="w-4 h-4" />}
          />
        </div>
        <div className="flex gap-2">
          <Select
            options={[{ value: '', label: 'All Statuses' }, ...STATUSES.map((s) => ({ value: s, label: s }))]}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-48"
          />
          <Select
            options={[{ value: '', label: 'All Platforms' }, ...PLATFORMS.map((p) => ({ value: p, label: p }))]}
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value)}
            className="w-36"
          />
          <Select
            options={[
              { value: '', label: 'All Campaigns' },
              ...Array.from(new Set(drafts.map((d) => d.campaignName).filter(Boolean) as string[])).map((c) => ({ value: c, label: c })),
            ]}
            value={filterCampaign}
            onChange={(e) => setFilterCampaign(e.target.value)}
            className="w-44"
          />
          <Button variant="primary" icon={<Plus className="w-4 h-4" />} onClick={() => router.push('/ideas')}>
            <span className="hidden sm:inline">New</span>
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3">Topic</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-3 py-3">Platform</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-3 py-3 hidden md:table-cell">Audience</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-3 py-3 hidden xl:table-cell">Campaign</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-3 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-3 py-3 hidden sm:table-cell">Updated</th>
                <th className="w-16 px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm font-medium">No drafts match your filters.</p>
                    <Button variant="primary" size="sm" className="mt-3" onClick={() => router.push('/ideas')}>
                      Create your first draft
                    </Button>
                  </td>
                </tr>
              ) : (
                sorted.map((draft) => (
                  <tr
                    key={draft.id}
                    className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                    onClick={() => router.push(`/editor/${draft.id}`)}
                  >
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-medium text-slate-900 line-clamp-1">{draft.topic}</p>
                      <p className="text-xs text-slate-400 mt-0.5 hidden sm:block">{draft.goal}</p>
                    </td>
                    <td className="px-3 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <PlatformBadge platform={draft.platform} />
                    </td>
                    <td className="px-3 py-3.5 hidden md:table-cell">
                      <p className="text-sm text-slate-600 line-clamp-1 max-w-[140px]">{draft.audience}</p>
                    </td>
                    <td className="px-3 py-3.5 hidden xl:table-cell">
                      {draft.campaignName ? (
                        <div>
                          <span className="flex items-center gap-1 text-xs text-indigo-600 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded-full w-fit">
                            <Tag className="w-2.5 h-2.5" />
                            {draft.campaignName}
                          </span>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400">{draft.campaign || '—'}</p>
                      )}
                    </td>
                    <td className="px-3 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <div><StatusBadge status={draft.status} /></div>
                      {(() => {
                        const open = (draft.reviewerComments ?? []).filter((c) => !c.resolved).length;
                        return open > 0 ? (
                          <div className="flex items-center gap-0.5 mt-1">
                            <MessageSquare className="w-3 h-3 text-rose-400" />
                            <span className="text-xs text-rose-500">{open}</span>
                          </div>
                        ) : null;
                      })()}
                    </td>
                    <td className="px-3 py-3.5 hidden sm:table-cell">
                      <p className="text-xs text-slate-400">{format(new Date(draft.updatedAt), 'dd MMM yyyy')}</p>
                      {draft.scheduledAt && (
                        <p className="text-xs text-purple-500 mt-0.5">📅 {format(new Date(draft.scheduledAt), 'dd MMM')}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => router.push(`/editor/${draft.id}`)}
                          className="p-1.5 hover:bg-indigo-100 rounded-md text-indigo-600 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(draft.id)}
                          className="p-1.5 hover:bg-red-100 rounded-md text-red-500 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {sorted.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs text-slate-400">Showing {sorted.length} of {total} drafts</p>
            {(search || filterStatus || filterPlatform) && (
              <button
                className="text-xs text-indigo-600 hover:underline"
                onClick={() => { setSearch(''); setFilterStatus(''); setFilterPlatform(''); setFilterCampaign(''); }}
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
