'use client';

import { useState } from 'react';
import { X, Save, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ContentDraft, PerformanceMetrics, Platform } from '@/types';
import { savePerformanceMetrics, getPerformanceByDraftId, generateId } from '@/lib/storage';

interface MetricsModalProps {
  draft: ContentDraft;
  onClose: () => void;
  onSave: () => void;
}

const PLATFORMS: Platform[] = ['LinkedIn', 'Facebook', 'Instagram', 'Xiaohongshu'];

interface MetricsForm {
  publishedDate: string;
  platform: Platform;
  impressions: string;
  likes: string;
  comments: string;
  shares: string;
  saves: string;
  linkClicks: string;
  enquiries: string;
  leads: string;
  notes: string;
}

function safeRate(numerator: number, denominator: number): number {
  if (!denominator) return 0;
  return (numerator / denominator) * 100;
}

export function MetricsModal({ draft, onClose, onSave }: MetricsModalProps) {
  const existing = getPerformanceByDraftId(draft.id);
  const [form, setForm] = useState<MetricsForm>({
    publishedDate: existing?.publishedDate
      ?? (draft.publishedAt ? draft.publishedAt.split('T')[0] : new Date().toISOString().split('T')[0]),
    platform: existing?.platform ?? draft.platform,
    impressions:  existing ? String(existing.impressions)  : '',
    likes:        existing ? String(existing.likes)        : '',
    comments:     existing ? String(existing.comments)     : '',
    shares:       existing ? String(existing.shares)       : '',
    saves:        existing ? String(existing.saves)        : '',
    linkClicks:   existing ? String(existing.linkClicks)   : '',
    enquiries:    existing ? String(existing.enquiries)    : '',
    leads:        existing ? String(existing.leads)        : '',
    notes:        existing?.notes ?? '',
  });

  const n = (v: string) => parseFloat(v) || 0;
  const impressions  = n(form.impressions);
  const likes        = n(form.likes);
  const comments     = n(form.comments);
  const shares       = n(form.shares);
  const saves        = n(form.saves);
  const linkClicks   = n(form.linkClicks);
  const leads        = n(form.leads);

  const engagementRate    = safeRate(likes + comments + shares + saves, impressions);
  const clickThroughRate  = safeRate(linkClicks, impressions);
  const leadConversionRate = safeRate(leads, linkClicks);

  const set = (k: keyof MetricsForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }));

  const handleSave = () => {
    const now = new Date().toISOString();
    const metrics: PerformanceMetrics = {
      id:                existing?.id ?? generateId(),
      draftId:           draft.id,
      platform:          form.platform,
      publishedDate:     form.publishedDate,
      impressions:       n(form.impressions),
      likes:             n(form.likes),
      comments:          n(form.comments),
      shares:            n(form.shares),
      saves:             n(form.saves),
      linkClicks:        n(form.linkClicks),
      enquiries:         n(form.enquiries),
      leads:             n(form.leads),
      engagementRate,
      clickThroughRate,
      leadConversionRate,
      notes:             form.notes,
      createdAt:         existing?.createdAt ?? now,
      updatedAt:         now,
    };
    savePerformanceMetrics(metrics);
    onSave();
  };

  const engColor = engagementRate >= 5 ? 'text-green-600' : engagementRate >= 2 ? 'text-amber-600' : 'text-rose-600';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <p className="font-semibold text-slate-900 text-sm">
              {existing ? 'Edit Performance Metrics' : 'Add Performance Metrics'}
            </p>
            <p className="text-xs text-slate-400 mt-0.5 truncate max-w-xs">{draft.topic}</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          {/* Date + Platform */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1">Published Date</label>
              <input
                type="date"
                value={form.publishedDate}
                onChange={set('publishedDate')}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1">Platform</label>
              <select
                value={form.platform}
                onChange={set('platform')}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          {/* Impressions */}
          <Input
            label="Impressions"
            type="number"
            min="0"
            placeholder="0"
            value={form.impressions}
            onChange={set('impressions')}
          />

          {/* Engagement fields */}
          <div>
            <p className="text-xs font-medium text-slate-600 mb-2">Engagement Breakdown</p>
            <div className="grid grid-cols-4 gap-2">
              {(['likes', 'comments', 'shares', 'saves'] as const).map((field) => (
                <div key={field}>
                  <label className="text-xs text-slate-400 block mb-1 capitalize">{field}</label>
                  <input
                    type="number" min="0" placeholder="0"
                    value={form[field]}
                    onChange={set(field)}
                    className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Link + conversion fields */}
          <div className="grid grid-cols-3 gap-2">
            {([
              { key: 'linkClicks' as const, label: 'Link Clicks' },
              { key: 'enquiries' as const, label: 'Enquiries' },
              { key: 'leads' as const, label: 'Leads' },
            ]).map(({ key, label }) => (
              <div key={key}>
                <label className="text-xs text-slate-400 block mb-1">{label}</label>
                <input
                  type="number" min="0" placeholder="0"
                  value={form[key]}
                  onChange={set(key)}
                  className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            ))}
          </div>

          {/* Calculated rates */}
          {impressions > 0 && (
            <div className="bg-indigo-50 rounded-xl p-3 border border-indigo-100">
              <p className="text-xs font-semibold text-indigo-700 mb-2 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                Calculated Rates
              </p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className={`text-lg font-bold ${engColor}`}>{engagementRate.toFixed(1)}%</p>
                  <p className="text-xs text-slate-500">Eng. Rate</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-700">{clickThroughRate.toFixed(2)}%</p>
                  <p className="text-xs text-slate-500">CTR</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-700">{leadConversionRate.toFixed(1)}%</p>
                  <p className="text-xs text-slate-500">Lead Conv.</p>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1">Notes (optional)</label>
            <textarea
              value={form.notes}
              onChange={set('notes')}
              rows={2}
              placeholder="Any context about this post's performance..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-100 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" icon={<Save className="w-3.5 h-3.5" />} onClick={handleSave}>
            Save Metrics
          </Button>
        </div>
      </div>
    </div>
  );
}
