'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Tag,
  Sparkles,
  ArrowRight,
  BarChart2,
  AlertCircle,
  CheckCircle,
  Clock,
  Globe,
  ChevronDown,
  ChevronUp,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { getCampaignTemplates } from '@/lib/campaignTemplates';
import { getCampaignSummary, CampaignSummaryItem } from '@/lib/storage';
import { getSignalsByService } from '@/lib/trendStore';
import { CampaignTemplate, MarketSignal } from '@/types';

const accentMap: Record<string, { bg: string; border: string; icon: string; badge: 'blue' | 'green' | 'amber' | 'indigo' | 'purple' | 'rose' | 'slate' }> = {
  indigo: { bg: 'bg-indigo-50', border: 'border-indigo-200', icon: 'bg-indigo-600', badge: 'indigo' },
  blue: { bg: 'bg-blue-50', border: 'border-blue-200', icon: 'bg-blue-600', badge: 'blue' },
  amber: { bg: 'bg-amber-50', border: 'border-amber-200', icon: 'bg-amber-500', badge: 'amber' },
  green: { bg: 'bg-green-50', border: 'border-green-200', icon: 'bg-green-600', badge: 'green' },
  purple: { bg: 'bg-purple-50', border: 'border-purple-200', icon: 'bg-purple-600', badge: 'purple' },
  rose: { bg: 'bg-rose-50', border: 'border-rose-200', icon: 'bg-rose-500', badge: 'rose' },
  slate: { bg: 'bg-slate-50', border: 'border-slate-200', icon: 'bg-slate-700', badge: 'slate' },
};

function CampaignCard({
  template,
  summary,
}: {
  template: CampaignTemplate;
  summary?: CampaignSummaryItem;
}) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const accent = accentMap[template.accentColor] ?? accentMap.indigo;
  const relatedSignals: MarketSignal[] = getSignalsByService(template.relatedService);

  return (
    <Card className={`${accent.border} overflow-hidden`}>
      {/* Header */}
      <div className={`-mx-5 -mt-5 px-5 py-4 ${accent.bg} border-b ${accent.border} mb-4`}>
        <div className="flex items-start gap-3">
          <div className={`w-8 h-8 ${accent.icon} rounded-lg flex items-center justify-center shrink-0`}>
            <Tag className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-slate-900">{template.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{template.relatedService}</p>
          </div>
          <Badge variant={accent.badge}>{template.funnelStage}</Badge>
        </div>
      </div>

      <p className="text-xs text-slate-600 leading-relaxed mb-3">{template.description}</p>

      <div className="space-y-1.5 text-xs text-slate-500 mb-4">
        <p><span className="font-medium text-slate-700">Audience:</span> {template.targetAudience}</p>
        <p><span className="font-medium text-slate-700">Platforms:</span> {template.recommendedPlatforms.join(', ')}</p>
        <p><span className="font-medium text-slate-700">Frequency:</span> {template.postingFrequency}</p>
        <p><span className="font-medium text-slate-700">Goal:</span> {template.primaryGoal}</p>
      </div>

      {/* Analytics summary */}
      {summary && summary.total > 0 && (
        <div className="flex gap-3 mb-4 p-2.5 bg-slate-50 rounded-lg border border-slate-100">
          {[
            { label: 'Total', count: summary.total, icon: BarChart2, color: 'text-slate-500' },
            { label: 'In Review', count: summary.byStatus?.['In Review'] ?? 0, icon: Clock, color: 'text-amber-500' },
            { label: 'Approved', count: summary.byStatus?.['Approved'] ?? 0, icon: CheckCircle, color: 'text-green-500' },
            { label: 'Published', count: summary.byStatus?.['Published'] ?? 0, icon: Globe, color: 'text-emerald-500' },
          ].map(({ label, count, icon: Icon, color }) => (
            <div key={label} className="flex-1 text-center">
              <Icon className={`w-3.5 h-3.5 mx-auto mb-0.5 ${color}`} />
              <p className="text-sm font-bold text-slate-800">{count}</p>
              <p className="text-xs text-slate-400">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Content gaps */}
      {summary && summary.gaps.length > 0 && (
        <div className="mb-4 space-y-1">
          {summary.gaps.map((gap, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-100 px-2.5 py-1.5 rounded-lg">
              <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
              {gap}
            </div>
          ))}
        </div>
      )}

      {/* Expandable topics */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 mb-3 font-medium"
      >
        {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        {expanded ? 'Hide' : 'Show'} {template.suggestedTopics.length} suggested topics
      </button>

      {expanded && (
        <div className="mb-4 space-y-1.5">
          {template.suggestedTopics.map((topic) => (
            <div
              key={topic}
              className="text-xs text-slate-600 bg-slate-50 border border-slate-100 px-2.5 py-1.5 rounded-lg leading-relaxed"
            >
              {topic}
            </div>
          ))}
        </div>
      )}

      {/* Related market signals */}
      {relatedSignals.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Active Market Signals
          </p>
          <div className="space-y-1.5">
            {relatedSignals.slice(0, 2).map((signal) => (
              <div key={signal.id} className="flex items-start gap-2 text-xs bg-emerald-50 border border-emerald-100 rounded-lg px-2.5 py-2">
                <TrendingUp className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-emerald-800 font-medium leading-snug">{signal.title}</p>
                  <p className="text-emerald-600 mt-0.5">{signal.sourceName}</p>
                </div>
                <button
                  onClick={() => router.push(`/trends`)}
                  className="text-emerald-600 hover:underline shrink-0"
                >
                  View →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant="primary"
          size="sm"
          icon={<ArrowRight className="w-3.5 h-3.5" />}
          iconPosition="right"
          onClick={() => router.push(`/ideas?campaign=${template.id}`)}
        >
          Use Template
        </Button>
        <Button
          variant="outline"
          size="sm"
          icon={<Sparkles className="w-3.5 h-3.5" />}
          onClick={() => router.push(`/ideas?campaign=${template.id}&auto=true`)}
        >
          Generate Ideas
        </Button>
      </div>
    </Card>
  );
}

function GapsWidget({ summary }: { summary: CampaignSummaryItem[] }) {
  const allGaps = summary
    .filter((s) => s.gaps.length > 0)
    .flatMap((s) => s.gaps.map((gap) => ({ campaign: s.campaignName, gap })));

  if (allGaps.length === 0) return null;

  return (
    <Card className="border-amber-200 bg-amber-50">
      <div className="flex items-center gap-2 mb-3">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
        <CardTitle className="text-amber-800">Content Gaps</CardTitle>
      </div>
      <div className="space-y-2">
        {allGaps.slice(0, 6).map(({ campaign, gap }, i) => (
          <div key={i} className="flex items-start gap-2 text-xs">
            <span className="text-amber-600 font-semibold shrink-0">{campaign}:</span>
            <span className="text-amber-700">{gap}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function CampaignsPage() {
  const templates = getCampaignTemplates();
  const [summary, setSummary] = useState<CampaignSummaryItem[]>([]);

  useEffect(() => {
    setSummary(getCampaignSummary());
  }, []);

  const summaryMap = Object.fromEntries(summary.map((s) => [s.campaignId, s]));

  const totalDrafts = summary.reduce((acc, s) => acc + s.total, 0);
  const totalApproved = summary.reduce((acc, s) => acc + (s.byStatus?.['Approved'] ?? 0), 0);
  const totalPublished = summary.reduce((acc, s) => acc + (s.byStatus?.['Published'] ?? 0), 0);
  const campaignsWithContent = summary.filter((s) => s.total > 0).length;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Campaign Templates</h1>
        <p className="text-sm text-slate-500 mt-1">
          Start new content from pre-built campaign briefs aligned to each Elitez service.
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Templates', value: templates.length, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Campaigns Active', value: campaignsWithContent, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Posts Approved', value: totalApproved, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Posts Published', value: totalPublished, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`${bg} rounded-xl p-4 text-center border border-white/60`}>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Content gaps */}
      <GapsWidget summary={summary} />

      {/* Campaign grid */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {templates.map((template) => (
          <CampaignCard
            key={template.id}
            template={template}
            summary={summaryMap[template.id]}
          />
        ))}
      </div>
    </div>
  );
}
