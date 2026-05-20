'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import {
  BarChart2,
  TrendingUp,
  Target,
  MousePointer,
  Plus,
  Edit2,
  AlertCircle,
  CheckCircle,
  Info,
  Lightbulb,
  Trophy,
  Users,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PlatformBadge } from '@/components/dashboard/PlatformBadge';
import { MetricsModal } from '@/components/performance/MetricsModal';
import { PerformanceBadge } from '@/components/performance/PerformanceBadge';
import {
  ContentDraft,
  PerformanceMetrics,
  CampaignPerformanceSummary,
  PlatformPerformanceSummary,
  ContentLearningInsight,
} from '@/types';
import {
  getAllDrafts,
  getPerformanceMetrics,
  getPerformanceByDraftId,
  getPerformanceStatus,
  getCampaignPerformanceSummary,
  getPlatformPerformanceSummary,
  getContentLearningInsights,
} from '@/lib/storage';

type PerfFilter = '' | 'No Metrics' | 'Low' | 'Average' | 'Strong';

export default function PerformancePage() {
  const router = useRouter();
  const [publishedDrafts, setPublishedDrafts] = useState<ContentDraft[]>([]);
  const [allMetrics, setAllMetrics] = useState<PerformanceMetrics[]>([]);
  const [campaignSummaries, setCampaignSummaries] = useState<CampaignPerformanceSummary[]>([]);
  const [platformSummaries, setPlatformSummaries] = useState<PlatformPerformanceSummary[]>([]);
  const [insights, setInsights] = useState<ContentLearningInsight[]>([]);
  const [modalDraft, setModalDraft] = useState<ContentDraft | null>(null);
  const [filterPlatform, setFilterPlatform] = useState('');
  const [filterPerf, setFilterPerf] = useState<PerfFilter>('');

  const load = useCallback(() => {
    const published = getAllDrafts().filter((d) => d.status === 'Published');
    setPublishedDrafts(published);
    setAllMetrics(getPerformanceMetrics());
    setCampaignSummaries(getCampaignPerformanceSummary());
    setPlatformSummaries(getPlatformPerformanceSummary());
    setInsights(getContentLearningInsights());
  }, []);

  useEffect(() => { load(); }, [load]);

  const totalLeads        = allMetrics.reduce((s, m) => s + m.leads, 0);
  const totalClicks       = allMetrics.reduce((s, m) => s + m.linkClicks, 0);
  const avgEngagementRate = allMetrics.length > 0
    ? allMetrics.reduce((s, m) => s + m.engagementRate, 0) / allMetrics.length : 0;
  const bestCampaign: string = campaignSummaries.filter((c) => c.postsWithMetrics > 0)[0]?.campaignName ?? '—';
  const bestPlatform: string = ([...platformSummaries].sort((a, b) => b.avgEngagementRate - a.avgEngagementRate)[0]?.platform as string | undefined) ?? '—';
  const missingMetrics = publishedDrafts.length - allMetrics.filter((m) => publishedDrafts.some((d) => d.id === m.draftId)).length;

  const filtered = publishedDrafts
    .filter((d) => !filterPlatform || d.platform === filterPlatform)
    .filter((d) => {
      if (!filterPerf) return true;
      return getPerformanceStatus(getPerformanceByDraftId(d.id)) === filterPerf;
    });

  const insightIcon   = { positive: CheckCircle, warning: AlertCircle, info: Info } as const;
  const insightBg     = { positive: 'bg-green-50 border-green-100', warning: 'bg-amber-50 border-amber-100', info: 'bg-blue-50 border-blue-100' } as const;
  const insightText   = { positive: 'text-green-800', warning: 'text-amber-800', info: 'text-blue-800' } as const;
  const insightIcon2  = { positive: 'text-green-600', warning: 'text-amber-600', info: 'text-blue-600' } as const;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Performance Tracker</h1>
        <p className="text-sm text-slate-500 mt-1">
          Log published post metrics and surface content learnings over time.
        </p>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          { label: 'Published Posts',   value: publishedDrafts.length, icon: BarChart2,    color: 'text-slate-600',  bg: 'bg-slate-100' },
          { label: 'With Metrics',      value: allMetrics.length,       icon: TrendingUp,   color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Avg Eng. Rate',     value: `${avgEngagementRate.toFixed(1)}%`, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Total Clicks',      value: totalClicks,              icon: MousePointer, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Total Leads',       value: totalLeads,               icon: Target,       color: 'text-green-600',  bg: 'bg-green-50' },
          { label: 'Missing Metrics',   value: missingMetrics,           icon: AlertCircle,  color: 'text-amber-600',  bg: 'bg-amber-50' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} padding="sm">
            <div className={`w-8 h-8 ${bg} rounded-lg flex items-center justify-center mb-2`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <p className="text-xl font-bold text-slate-900">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5 leading-tight">{label}</p>
          </Card>
        ))}
      </div>

      {/* Best performers row */}
      {(bestCampaign !== '—' || bestPlatform !== '—') && (
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-3 bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3">
            <Trophy className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <p className="text-xs text-indigo-500 font-semibold uppercase tracking-wide">Best Campaign</p>
              <p className="text-sm font-semibold text-indigo-900">{bestCampaign}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl px-4 py-3">
            <Trophy className="w-5 h-5 text-green-600 shrink-0" />
            <div>
              <p className="text-xs text-green-500 font-semibold uppercase tracking-wide">Best Platform</p>
              <p className="text-sm font-semibold text-green-900">{bestPlatform}</p>
            </div>
          </div>
        </div>
      )}

      {/* Published Posts Table */}
      <div>
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <h2 className="text-sm font-semibold text-slate-700">
            Published Posts {filtered.length !== publishedDrafts.length && `(${filtered.length} shown)`}
          </h2>
          <div className="flex gap-2">
            <select
              value={filterPlatform}
              onChange={(e) => setFilterPlatform(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Platforms</option>
              {['LinkedIn', 'Facebook', 'Instagram', 'Xiaohongshu'].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select
              value={filterPerf}
              onChange={(e) => setFilterPerf(e.target.value as PerfFilter)}
              className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Performance</option>
              {(['No Metrics', 'Low', 'Average', 'Strong'] as const).map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {publishedDrafts.length === 0 ? (
          <Card>
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <BarChart2 className="w-10 h-10 mb-3 opacity-40" />
              <p className="text-sm font-medium text-slate-500">No published posts yet</p>
              <p className="text-xs mt-1">Mark posts as Published in the editor to track their performance here.</p>
            </div>
          </Card>
        ) : (
          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-sm">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Post</th>
                    <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Campaign</th>
                    <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Platform</th>
                    <th className="text-right px-3 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Impressions</th>
                    <th className="text-right px-3 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Eng. Rate</th>
                    <th className="text-right px-3 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Clicks</th>
                    <th className="text-right px-3 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Leads</th>
                    <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filtered.map((draft) => {
                    const metrics = allMetrics.find((m) => m.draftId === draft.id) ?? null;
                    const perfStatus = getPerformanceStatus(metrics);
                    const engColor = metrics
                      ? metrics.engagementRate >= 5 ? 'text-green-600'
                      : metrics.engagementRate >= 2 ? 'text-amber-600'
                      : 'text-rose-600'
                      : 'text-slate-300';
                    return (
                      <tr key={draft.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3 align-top">
                          <p
                            className="font-medium text-slate-900 text-xs leading-snug line-clamp-2 hover:text-indigo-700 cursor-pointer max-w-[220px]"
                            onClick={() => router.push(`/editor/${draft.id}`)}
                          >
                            {draft.topic}
                          </p>
                          {draft.publishedAt && (
                            <p className="text-xs text-slate-400 mt-0.5">{format(new Date(draft.publishedAt), 'dd MMM yyyy')}</p>
                          )}
                        </td>
                        <td className="px-3 py-3 align-top hidden md:table-cell">
                          {draft.campaignName
                            ? <span className="text-xs text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-full">{draft.campaignName}</span>
                            : <span className="text-xs text-slate-300">—</span>}
                        </td>
                        <td className="px-3 py-3 align-top">
                          <PlatformBadge platform={draft.platform} />
                        </td>
                        <td className="px-3 py-3 text-right align-top">
                          <span className="text-sm text-slate-700">
                            {metrics ? metrics.impressions.toLocaleString() : '—'}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right align-top">
                          <span className={`text-sm font-semibold ${engColor}`}>
                            {metrics ? `${metrics.engagementRate.toFixed(1)}%` : '—'}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right align-top hidden lg:table-cell">
                          <span className="text-sm text-slate-700">
                            {metrics ? metrics.linkClicks.toLocaleString() : '—'}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right align-top hidden lg:table-cell">
                          <span className="text-sm text-slate-700">
                            {metrics ? metrics.leads.toLocaleString() : '—'}
                          </span>
                        </td>
                        <td className="px-3 py-3 align-top">
                          <PerformanceBadge status={perfStatus} />
                        </td>
                        <td className="px-4 py-3 align-top">
                          <Button
                            variant={metrics ? 'outline' : 'primary'}
                            size="sm"
                            icon={metrics ? <Edit2 className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                            onClick={() => setModalDraft(draft)}
                          >
                            {metrics ? 'Edit' : 'Add'}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && publishedDrafts.length > 0 && (
              <div className="px-4 py-6 text-center text-sm text-slate-400">
                No posts match the current filters.
              </div>
            )}
          </Card>
        )}
      </div>

      {/* Campaign Performance */}
      {campaignSummaries.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Campaign Performance</h2>
          <div className="space-y-3">
            {campaignSummaries.map((c) => (
              <Card key={c.campaignId} padding="sm">
                <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                  <p className="font-semibold text-slate-900 text-sm">{c.campaignName}</p>
                  <div className="flex gap-3 text-xs text-slate-400">
                    <span>{c.publishedCount} published</span>
                    <span>·</span>
                    <span>{c.postsWithMetrics} with data</span>
                  </div>
                </div>
                {c.postsWithMetrics > 0 && (
                  <div className="grid grid-cols-3 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">Avg Eng. Rate</p>
                      <p className={`text-base font-bold ${c.avgEngagementRate >= 5 ? 'text-green-600' : c.avgEngagementRate >= 2 ? 'text-amber-600' : 'text-rose-600'}`}>
                        {c.avgEngagementRate.toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">Total Clicks</p>
                      <p className="text-base font-bold text-slate-700">{c.totalLinkClicks}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">Total Leads</p>
                      <p className="text-base font-bold text-slate-700">{c.totalLeads}</p>
                    </div>
                  </div>
                )}
                <p className="text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                  {c.recommendation}
                </p>
                {c.bestPostHook && (
                  <p className="text-xs text-slate-400 mt-2 italic line-clamp-2">
                    Best hook: &ldquo;{c.bestPostHook}&hellip;&rdquo;
                  </p>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Platform Performance */}
      {platformSummaries.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Platform Performance</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {platformSummaries.map((p) => (
              <Card key={p.platform} padding="sm">
                <div className="flex items-center justify-between mb-3">
                  <PlatformBadge platform={p.platform} />
                  <span className="text-xs text-slate-400">{p.publishedCount} post{p.publishedCount !== 1 ? 's' : ''}</span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-center mb-2">
                  <div>
                    <p className={`text-base font-bold ${p.postsWithMetrics > 0 ? (p.avgEngagementRate >= 5 ? 'text-green-600' : p.avgEngagementRate >= 2 ? 'text-amber-600' : 'text-rose-600') : 'text-slate-300'}`}>
                      {p.postsWithMetrics > 0 ? `${p.avgEngagementRate.toFixed(1)}%` : '—'}
                    </p>
                    <p className="text-xs text-slate-400">Eng.</p>
                  </div>
                  <div>
                    <p className="text-base font-bold text-slate-700">{p.postsWithMetrics > 0 ? p.totalClicks : '—'}</p>
                    <p className="text-xs text-slate-400">Clicks</p>
                  </div>
                  <div>
                    <p className="text-base font-bold text-slate-700">{p.postsWithMetrics > 0 ? p.totalLeads : '—'}</p>
                    <p className="text-xs text-slate-400">Leads</p>
                  </div>
                </div>
                {p.bestCampaign && (
                  <p className="text-xs text-slate-400 border-t border-slate-100 pt-2 truncate">
                    Top: <span className="text-indigo-600">{p.bestCampaign}</span>
                  </p>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Learning Insights */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
          <Lightbulb className="w-4 h-4 text-amber-500" />
          What We Learned
        </h2>
        <div className="space-y-2">
          {insights.map((insight, i) => {
            const Icon = insightIcon[insight.type];
            return (
              <div key={i} className={`flex items-start gap-3 px-4 py-3 rounded-xl border ${insightBg[insight.type]}`}>
                <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${insightIcon2[insight.type]}`} />
                <div className={insightText[insight.type]}>
                  <p className="text-sm font-semibold">{insight.title}</p>
                  <p className="text-xs mt-0.5 opacity-80">{insight.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Metrics modal */}
      {modalDraft && (
        <MetricsModal
          draft={modalDraft}
          onClose={() => setModalDraft(null)}
          onSave={() => { setModalDraft(null); load(); }}
        />
      )}
    </div>
  );
}
