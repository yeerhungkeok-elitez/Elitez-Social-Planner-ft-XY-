'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  TrendingUp,
  Plus,
  Zap,
  Globe,
  AlertTriangle,
  CheckCircle,
  Minus,
  Sparkles,
  Radio,
  Database,
  ExternalLink,
  X,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MarketSignal, FreshContentOpportunity, SignalSourceType, SignalRegion, SignalAudience } from '@/types';
import {
  getTodaySignals,
  getFreshContentOpportunities,
  markOpportunityUsed,
  saveMarketSignal,
  deleteMarketSignal,
  calculateFreshnessScore,
} from '@/lib/trendStore';
import { generateId } from '@/lib/storage';

const SOURCE_LABELS: Record<SignalSourceType, string> = {
  government: 'Gov / MOM',
  linkedin: 'LinkedIn',
  competitor: 'Competitor',
  news: 'News',
  google_trends: 'Google Trends',
  internal_performance: 'Internal Data',
  manual: 'Manual Entry',
};

const SOURCE_COLORS: Record<SignalSourceType, string> = {
  government: 'bg-blue-50 text-blue-700 border-blue-100',
  linkedin: 'bg-indigo-50 text-indigo-700 border-indigo-100',
  competitor: 'bg-rose-50 text-rose-700 border-rose-100',
  news: 'bg-amber-50 text-amber-700 border-amber-100',
  google_trends: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  internal_performance: 'bg-purple-50 text-purple-700 border-purple-100',
  manual: 'bg-slate-100 text-slate-600 border-slate-200',
};

const RISK_CONFIG = {
  low: { label: 'Low Risk', className: 'text-green-600 bg-green-50', icon: CheckCircle },
  medium: { label: 'Med Risk', className: 'text-amber-600 bg-amber-50', icon: Minus },
  high: { label: 'High Risk', className: 'text-rose-600 bg-rose-50', icon: AlertTriangle },
};

function FreshnessBar({ score }: { score: number }) {
  const pct = Math.round((score / 10) * 100);
  const color = score >= 7 ? 'bg-green-500' : score >= 4 ? 'bg-amber-400' : 'bg-rose-400';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-medium text-slate-500 w-6 text-right">{score.toFixed(1)}</span>
    </div>
  );
}

function SignalCard({
  signal,
  onDelete,
  onSelectSignal,
  selected,
}: {
  signal: MarketSignal;
  onDelete: (id: string) => void;
  onSelectSignal: (id: string | null) => void;
  selected: boolean;
}) {
  const score = calculateFreshnessScore(signal);
  const sourceLabel = SOURCE_LABELS[signal.sourceType] ?? signal.sourceType;
  const sourceColor = SOURCE_COLORS[signal.sourceType] ?? SOURCE_COLORS.manual;

  return (
    <Card className={`flex flex-col gap-3 transition-all ${selected ? 'ring-2 ring-indigo-400' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800 leading-snug">{signal.title}</p>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            <span className={`text-xs px-2 py-0.5 rounded-full border ${sourceColor}`}>
              {sourceLabel}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-50 border border-slate-100 text-slate-600">
              {signal.region}
            </span>
            {signal.audience.map((a) => (
              <span key={a} className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600">
                {a}
              </span>
            ))}
          </div>
        </div>
        {signal.isManual && (
          <button
            onClick={() => onDelete(signal.id)}
            className="text-slate-300 hover:text-rose-400 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <p className="text-xs text-slate-600 leading-relaxed">{signal.summary}</p>

      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Freshness</p>
        <FreshnessBar score={score} />
      </div>

      <div className="flex gap-2 pt-1 border-t border-slate-100">
        <Button
          variant={selected ? 'primary' : 'outline'}
          size="sm"
          icon={<Zap className="w-3 h-3" />}
          onClick={() => onSelectSignal(selected ? null : signal.id)}
          className="flex-1"
        >
          {selected ? 'Showing Opportunities' : 'View Opportunities'}
        </Button>
        {signal.sourceUrl && (
          <a
            href={signal.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-indigo-600 border border-slate-200 rounded-lg px-2 py-1"
          >
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </Card>
  );
}

function OpportunityCard({
  opp,
  signalTitle,
  onGenerate,
}: {
  opp: FreshContentOpportunity;
  signalTitle: string;
  onGenerate: (opp: FreshContentOpportunity) => void;
}) {
  const risk = RISK_CONFIG[opp.repetitionRisk];
  const RiskIcon = risk.icon;
  const isUsed = !!opp.usedAt;

  return (
    <Card className={`flex flex-col gap-3 ${isUsed ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800">{opp.title}</p>
          <div className="flex flex-wrap gap-1.5 mt-1">
            <span className="text-xs px-2 py-0.5 bg-slate-50 border border-slate-100 text-slate-600 rounded-full">
              {opp.funnelStage}
            </span>
            <span className="text-xs px-2 py-0.5 bg-slate-50 border border-slate-100 text-slate-600 rounded-full">
              {opp.suggestedFormat}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 ${risk.className}`}>
              <RiskIcon className="w-2.5 h-2.5" />
              {risk.label}
            </span>
          </div>
        </div>
        <FreshnessBar score={opp.freshnessScore} />
      </div>

      <div className="bg-indigo-50 rounded-lg px-3 py-2.5 border border-indigo-100">
        <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wide mb-1">Hook</p>
        <p className="text-sm text-indigo-800 leading-relaxed italic">"{opp.hook}"</p>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Why Now</p>
        <p className="text-xs text-slate-600 leading-relaxed">{opp.whyNow}</p>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <p className="font-semibold text-slate-400 uppercase tracking-wide mb-0.5">Audience</p>
          <p className="text-slate-600">{opp.targetAudience}</p>
        </div>
        <div>
          <p className="font-semibold text-slate-400 uppercase tracking-wide mb-0.5">Service</p>
          <p className="text-slate-600">{opp.relatedService}</p>
        </div>
      </div>

      <div className="pt-1 border-t border-slate-100">
        <p className="text-xs text-slate-400 mb-2">
          Signal: <span className="text-slate-600">{signalTitle}</span>
        </p>
        <Button
          variant="primary"
          size="sm"
          icon={<Sparkles className="w-3 h-3" />}
          onClick={() => onGenerate(opp)}
          className="w-full"
          disabled={isUsed}
        >
          {isUsed ? 'Already Generated' : 'Generate Draft from Trend'}
        </Button>
      </div>
    </Card>
  );
}

const EMPTY_SIGNAL_FORM = {
  title: '',
  summary: '',
  sourceName: '',
  region: 'SEA' as SignalRegion,
  trendStrength: 7,
};

export default function TrendsPage() {
  const router = useRouter();
  const [signals, setSignals] = useState<MarketSignal[]>([]);
  const [opportunities, setOpportunities] = useState<FreshContentOpportunity[]>([]);
  const [selectedSignalId, setSelectedSignalId] = useState<string | null>(null);
  const [filterAudience, setFilterAudience] = useState<SignalAudience | ''>('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(EMPTY_SIGNAL_FORM);

  const load = () => {
    const sigs = getTodaySignals();
    setSignals(sigs);
    setOpportunities(getFreshContentOpportunities(selectedSignalId ?? undefined));
  };

  useEffect(() => {
    load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setOpportunities(getFreshContentOpportunities(selectedSignalId ?? undefined));
  }, [selectedSignalId]);

  const handleSelectSignal = (id: string | null) => {
    setSelectedSignalId(id);
  };

  const handleGenerate = (opp: FreshContentOpportunity) => {
    markOpportunityUsed(opp.id);
    const signal = signals.find((s) => s.id === opp.signalId);
    const params = new URLSearchParams({
      signal: opp.signalId,
      hook: opp.hook,
      topic: opp.title,
      whyNow: opp.whyNow,
      service: opp.relatedService,
    });
    if (opp.campaignId) params.set('campaign', opp.campaignId);
    if (signal) params.set('sourceName', signal.sourceName);
    router.push(`/ideas?${params.toString()}`);
  };

  const handleAddSignal = () => {
    if (!form.title.trim() || !form.summary.trim()) return;
    const now = new Date();
    const expires = new Date(now);
    expires.setDate(expires.getDate() + 7);

    const signal: MarketSignal = {
      id: generateId(),
      title: form.title.trim(),
      summary: form.summary.trim(),
      sourceType: 'manual',
      sourceName: form.sourceName.trim() || 'Manual entry',
      region: form.region,
      relatedServices: [],
      relatedCampaigns: [],
      audience: [],
      trendStrength: form.trendStrength,
      freshnessDate: now.toISOString().split('T')[0],
      expiresAt: expires.toISOString().split('T')[0],
      suggestedAngles: [],
      recommendedFormats: ['Text Post'],
      createdAt: now.toISOString(),
      isManual: true,
    };
    saveMarketSignal(signal);
    setForm(EMPTY_SIGNAL_FORM);
    setShowAddForm(false);
    load();
  };

  const handleDelete = (id: string) => {
    deleteMarketSignal(id);
    if (selectedSignalId === id) setSelectedSignalId(null);
    load();
  };

  const filteredSignals = filterAudience
    ? signals.filter((s) => s.audience.includes(filterAudience))
    : signals;

  const visibleOpportunities = selectedSignalId
    ? opportunities
    : filterAudience
    ? opportunities.filter((opp) => {
        const sig = signals.find((s) => s.id === opp.signalId);
        return sig?.audience.includes(filterAudience);
      })
    : opportunities;

  const AUDIENCES: SignalAudience[] = ['Employers', 'Jobseekers', 'HR Leaders', 'SMEs', 'Regional Businesses'];
  const topThree = opportunities.filter((o) => !o.usedAt).slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Market Intelligence</h1>
          <p className="text-sm text-slate-500 mt-1">
            Today's signals and fresh content opportunities from the market.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setShowAddForm(!showAddForm)}
        >
          Add Signal
        </Button>
      </div>

      {/* Add Signal Form */}
      {showAddForm && (
        <Card className="space-y-4 border-indigo-100 bg-indigo-50/40">
          <p className="text-sm font-semibold text-slate-700">Add a Market Signal</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <Input
                placeholder="Signal title (e.g. 'Retrenchments rising in tech sector')"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <textarea
                className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none bg-white"
                rows={3}
                placeholder="What is this signal about? Why does it matter to Elitez's audience?"
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
              />
            </div>
            <Input
              placeholder="Source name (e.g. CNA, LinkedIn, internal)"
              value={form.sourceName}
              onChange={(e) => setForm({ ...form, sourceName: e.target.value })}
            />
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-500 shrink-0">Strength (1–10)</label>
              <input
                type="range"
                min={1}
                max={10}
                value={form.trendStrength}
                onChange={(e) => setForm({ ...form, trendStrength: Number(e.target.value) })}
                className="flex-1"
              />
              <span className="text-sm font-semibold text-indigo-600 w-6 text-center">{form.trendStrength}</span>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={handleAddSignal}>Save Signal</Button>
          </div>
        </Card>
      )}

      {/* Today's Top 3 */}
      {topThree.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-50 to-slate-50 border border-indigo-100 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <p className="text-sm font-semibold text-indigo-800">Today's Top Opportunities</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {topThree.map((opp) => {
              const signal = signals.find((s) => s.id === opp.signalId);
              return (
                <div key={opp.id} className="bg-white rounded-xl border border-indigo-100 p-3 space-y-2">
                  <p className="text-xs font-semibold text-slate-700 leading-snug">{opp.title}</p>
                  <p className="text-xs text-slate-500 italic line-clamp-2">"{opp.hook}"</p>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs text-indigo-600">{signal?.sourceName}</span>
                    <button
                      onClick={() => handleGenerate(opp)}
                      className="text-xs font-medium text-indigo-600 hover:underline"
                    >
                      Generate →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Audience filter chips */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterAudience('')}
          className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
            filterAudience === ''
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
          }`}
        >
          All Audiences
        </button>
        {AUDIENCES.map((a) => (
          <button
            key={a}
            onClick={() => setFilterAudience(a === filterAudience ? '' : a)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              filterAudience === a
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      {/* Signals grid */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Radio className="w-4 h-4 text-slate-400" />
          <h2 className="text-sm font-semibold text-slate-700">
            Market Signals ({filteredSignals.length})
          </h2>
          {selectedSignalId && (
            <button
              onClick={() => setSelectedSignalId(null)}
              className="text-xs text-indigo-600 hover:underline ml-2"
            >
              Show all opportunities
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredSignals.map((signal) => (
            <SignalCard
              key={signal.id}
              signal={signal}
              onDelete={handleDelete}
              onSelectSignal={handleSelectSignal}
              selected={selectedSignalId === signal.id}
            />
          ))}
        </div>
      </div>

      {/* Opportunities */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-semibold text-slate-700">
            {selectedSignalId
              ? `Opportunities for selected signal (${visibleOpportunities.length})`
              : `All Content Opportunities (${visibleOpportunities.length})`}
          </h2>
        </div>
        {visibleOpportunities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
            <TrendingUp className="w-8 h-8 mb-2 opacity-40" />
            <p className="text-sm font-medium text-slate-500">No opportunities found.</p>
            <p className="text-xs text-slate-400 mt-0.5">Try a different filter or add a market signal.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {visibleOpportunities.map((opp) => {
              const signal = signals.find((s) => s.id === opp.signalId);
              return (
                <OpportunityCard
                  key={opp.id}
                  opp={opp}
                  signalTitle={signal?.title ?? ''}
                  onGenerate={handleGenerate}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Future Data Connectors */}
      <div className="border border-dashed border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-slate-400" />
          <p className="text-sm font-semibold text-slate-500">Future Data Connectors</p>
          <span className="text-xs bg-slate-100 text-slate-400 px-2 py-0.5 rounded-full">Coming Soon</span>
        </div>
        <p className="text-xs text-slate-400 max-w-lg">
          Automatically pull signals from live data sources — no manual entry required.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { name: 'Google Trends', icon: Globe, desc: 'Search volume spikes for HR topics in SEA' },
            { name: 'LinkedIn Insights', icon: TrendingUp, desc: 'Top trending posts and engagement signals' },
            { name: 'MOM / Gov APIs', icon: Radio, desc: 'Labour data & employment statistics' },
            { name: 'Internal Performance', icon: Zap, desc: 'Auto-detect high-engagement post patterns' },
          ].map((connector) => {
            const Icon = connector.icon;
            return (
              <div key={connector.name} className="bg-slate-50 rounded-xl p-3 space-y-1.5 opacity-70">
                <div className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5 text-slate-400" />
                  <p className="text-xs font-semibold text-slate-500">{connector.name}</p>
                </div>
                <p className="text-xs text-slate-400 leading-snug">{connector.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
