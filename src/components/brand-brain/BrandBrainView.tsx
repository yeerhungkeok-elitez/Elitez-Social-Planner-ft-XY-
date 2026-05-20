'use client';

import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2, Check, Edit2, X, Save, RotateCcw } from 'lucide-react';
import { clsx } from 'clsx';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { brandBrain } from '@/lib/brandBrain';
import { getBrandBrainOverrides, saveBrandBrainOverrides, resetBrandBrainOverrides } from '@/lib/storage';
import { getCampaignTemplates } from '@/lib/campaignTemplates';
import { BrandBrainOverrides } from '@/types';

type Tab = 'services' | 'tone' | 'proofpoints' | 'pillars' | 'strategy';

// ─── Inline editable list ────────────────────────────────────────────────────

function EditableList({
  title,
  items,
  onUpdate,
  variant = 'default',
  placeholder = 'Add new item...',
}: {
  title: string;
  items: string[];
  onUpdate: (items: string[]) => void;
  variant?: 'default' | 'danger';
  placeholder?: string;
}) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [newItem, setNewItem] = useState('');

  const startEdit = (i: number) => {
    setEditingIndex(i);
    setEditValue(items[i]);
  };

  const saveEdit = () => {
    if (editingIndex === null) return;
    const updated = [...items];
    updated[editingIndex] = editValue.trim();
    onUpdate(updated.filter(Boolean));
    setEditingIndex(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditValue('');
  };

  const deleteItem = (i: number) => {
    onUpdate(items.filter((_, idx) => idx !== i));
  };

  const addItem = () => {
    if (!newItem.trim()) return;
    onUpdate([...items, newItem.trim()]);
    setNewItem('');
  };

  return (
    <div>
      <p className={clsx(
        'text-xs font-semibold uppercase tracking-wide mb-2',
        variant === 'danger' ? 'text-red-600' : 'text-slate-500'
      )}>
        {title}
      </p>
      <div className="space-y-1.5">
        {items.map((item, i) => (
          <div key={i} className="group">
            {editingIndex === i ? (
              <div className="flex gap-1">
                <input
                  autoFocus
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') cancelEdit(); }}
                  className="flex-1 text-sm px-2 py-1 border border-indigo-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button onClick={saveEdit} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md">
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button onClick={cancelEdit} className="p-1.5 text-slate-400 hover:bg-slate-50 rounded-md">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className={clsx(
                'flex items-center gap-2 px-2 py-1.5 rounded-md',
                variant === 'danger' ? 'bg-red-50' : 'bg-slate-50'
              )}>
                <span className={clsx('text-xs shrink-0 font-bold', variant === 'danger' ? 'text-red-500' : 'text-slate-400')}>
                  {variant === 'danger' ? '✗' : '→'}
                </span>
                <p className="text-sm text-slate-700 flex-1 leading-snug">{item}</p>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => startEdit(i)} className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-white rounded">
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button onClick={() => deleteItem(i)} className="p-1 text-slate-400 hover:text-red-500 hover:bg-white rounded">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Add new */}
        <div className="flex gap-1 mt-1">
          <input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') addItem(); }}
            placeholder={placeholder}
            className="flex-1 text-sm px-2 py-1 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 placeholder:text-slate-400"
          />
          <button
            onClick={addItem}
            disabled={!newItem.trim()}
            className="p-1.5 bg-indigo-600 text-white rounded-md disabled:opacity-40 hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function BrandBrainView() {
  const [activeTab, setActiveTab] = useState<Tab>('services');
  const [expandedService, setExpandedService] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<BrandBrainOverrides | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setOverrides(getBrandBrainOverrides());
  }, []);

  const handleSave = () => {
    if (!overrides) return;
    saveBrandBrainOverrides(overrides);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    if (!confirm('Reset all Brand Brain customisations to defaults?')) return;
    resetBrandBrainOverrides();
    setOverrides(getBrandBrainOverrides());
  };

  const updateOverride = <K extends keyof BrandBrainOverrides>(key: K, value: BrandBrainOverrides[K]) => {
    setOverrides((prev) => prev ? { ...prev, [key]: value } : prev);
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'services', label: 'Services' },
    { key: 'tone', label: 'Brand Tone' },
    { key: 'proofpoints', label: 'Proof Points' },
    { key: 'pillars', label: 'Content Pillars' },
    { key: 'strategy', label: 'Campaign Map' },
  ];

  return (
    <div className="space-y-4">
      {/* Company header */}
      <Card className="bg-gradient-to-br from-indigo-600 to-indigo-800 border-0">
        <div className="text-white">
          <div className="flex items-start justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-xl font-bold">{brandBrain.company.name}</h2>
              <p className="text-indigo-200 text-sm mt-0.5">{brandBrain.company.tagline}</p>
            </div>
            <Badge variant="indigo" className="bg-white/20 text-white border-0">Est. {brandBrain.company.founded}</Badge>
          </div>
          <p className="text-sm text-indigo-100 mt-3 leading-relaxed">{brandBrain.company.description}</p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {brandBrain.company.regions.map((r) => (
              <span key={r} className="text-xs bg-white/10 text-white px-2 py-0.5 rounded-full">{r}</span>
            ))}
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={clsx(
              'flex-1 min-w-[80px] py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap',
              activeTab === tab.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Services tab ── */}
      {activeTab === 'services' && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500">Click any service to see key messages and content angle ideas.</p>
          {brandBrain.services.map((service) => (
            <Card key={service.slug} padding="none">
              <button
                onClick={() => setExpandedService(expandedService === service.slug ? null : service.slug)}
                className="w-full flex items-center justify-between px-4 py-3 text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{service.icon}</span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{service.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5 hidden sm:block">{service.description}</p>
                  </div>
                </div>
                {expandedService === service.slug
                  ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
              </button>

              {expandedService === service.slug && (
                <div className="px-4 pb-4 border-t border-slate-100 pt-3 space-y-4">
                  <p className="text-sm text-slate-600">{service.description}</p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Key Benefits</p>
                      <ul className="space-y-1">
                        {service.keyBenefits.map((b, i) => (
                          <li key={i} className="text-sm text-slate-600 flex gap-2">
                            <span className="text-indigo-500 font-bold shrink-0">→</span>{b}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Key Messages</p>
                      <ul className="space-y-1">
                        {service.keyMessages.map((m, i) => (
                          <li key={i} className="text-sm text-slate-600 flex gap-2">
                            <span className="text-emerald-500 font-bold shrink-0">✓</span>{m}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="bg-amber-50 rounded-lg p-3 border border-amber-100">
                    <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2">Content Angles to Explore</p>
                    <ul className="space-y-1">
                      {service.contentAngles.map((a, i) => (
                        <li key={i} className="text-sm text-slate-600 flex gap-2">
                          <span className="text-amber-500 shrink-0">💡</span>{a}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Target Audience</p>
                    <p className="text-sm text-slate-600">{service.targetAudience}</p>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* ── Brand Tone tab (EDITABLE) ── */}
      {activeTab === 'tone' && overrides && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-sm text-slate-600">
              These rules feed directly into AI generation. Edit them to shape how Elitez content sounds.
            </p>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={handleReset}>
                Reset
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                onClick={handleSave}
              >
                {saved ? 'Saved!' : 'Save Changes'}
              </Button>
            </div>
          </div>

          <Card>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Our Brand Voice</p>
            <div className="flex flex-wrap gap-2">
              {brandBrain.brandTone.voice.map((v) => (
                <span key={v} className="px-3 py-1 bg-indigo-100 text-indigo-800 text-sm font-medium rounded-full">{v}</span>
              ))}
            </div>
          </Card>

          <div className="grid sm:grid-cols-2 gap-4">
            <Card>
              <EditableList
                title="✓ Do This"
                items={overrides.doThis}
                onUpdate={(items) => updateOverride('doThis', items)}
                placeholder="Add a tone rule..."
              />
            </Card>
            <Card>
              <EditableList
                title="✗ Avoid This"
                items={overrides.avoidThis}
                onUpdate={(items) => updateOverride('avoidThis', items)}
                variant="danger"
                placeholder="Add something to avoid..."
              />
            </Card>
          </div>

          <Card>
            <EditableList
              title="🚫 Banned Phrases"
              items={overrides.bannedPhrases}
              onUpdate={(items) => updateOverride('bannedPhrases', items)}
              variant="danger"
              placeholder="Add a banned phrase..."
            />
            <p className="text-xs text-slate-400 mt-2">These phrases will be flagged in future AI generation.</p>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Audience-Specific Approach</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-xs font-semibold text-blue-700 mb-1">For Employers</p>
                <p className="text-sm text-slate-700">{brandBrain.brandTone.approachForEmployers}</p>
              </div>
              <div className="bg-amber-50 rounded-lg p-3">
                <p className="text-xs font-semibold text-amber-700 mb-1">For Jobseekers</p>
                <p className="text-sm text-slate-700">{brandBrain.brandTone.approachForJobseekers}</p>
              </div>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button
              variant="primary"
              icon={saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              onClick={handleSave}
            >
              {saved ? 'Saved!' : 'Save Brand Tone Changes'}
            </Button>
          </div>
        </div>
      )}

      {/* ── Proof Points tab (EDITABLE) ── */}
      {activeTab === 'proofpoints' && overrides && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-sm text-slate-600">
              Proof points are used to back up claims in AI-generated content. Keep them factual and specific.
            </p>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={handleReset}>Reset</Button>
              <Button
                variant="primary"
                size="sm"
                icon={saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                onClick={handleSave}
              >
                {saved ? 'Saved!' : 'Save Changes'}
              </Button>
            </div>
          </div>

          <Card>
            <EditableList
              title="Elitez Proof Points"
              items={overrides.proofPoints}
              onUpdate={(items) => updateOverride('proofPoints', items)}
              placeholder="Add a proof point..."
            />
          </Card>

          <Card>
            <EditableList
              title="CTA Templates"
              items={overrides.ctaTemplates}
              onUpdate={(items) => updateOverride('ctaTemplates', items)}
              placeholder="Add a CTA template..."
            />
            <p className="text-xs text-slate-400 mt-2">These are pulled randomly when AI generates CTAs.</p>
          </Card>

          <div className="flex justify-end">
            <Button
              variant="primary"
              icon={saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              onClick={handleSave}
            >
              {saved ? 'Saved!' : 'Save Proof Points'}
            </Button>
          </div>
        </div>
      )}

      {/* ── Content Pillars tab ── */}
      {activeTab === 'pillars' && (
        <div className="grid sm:grid-cols-2 gap-4">
          {brandBrain.contentPillars.map((pillar) => (
            <Card key={pillar.name}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{pillar.icon}</span>
                <p className="font-semibold text-slate-900">{pillar.name}</p>
              </div>
              <p className="text-sm text-slate-600 mb-3">{pillar.description}</p>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Example Topics</p>
                <div className="flex flex-wrap gap-1.5">
                  {pillar.examples.map((ex) => (
                    <span key={ex} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{ex}</span>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* ── Campaign Strategy Map tab ── */}
      {activeTab === 'strategy' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            All campaign templates mapped by service, funnel stage, and strategic CTA — your content planning at a glance.
          </p>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm min-w-[640px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Service</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Campaign</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Funnel Stage</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Suggested CTA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {getCampaignTemplates().map((t) => {
                  const funnelColors: Record<string, string> = {
                    'Awareness': 'bg-blue-50 text-blue-700',
                    'Consideration': 'bg-amber-50 text-amber-700',
                    'Lead Generation': 'bg-indigo-50 text-indigo-700',
                    'Jobseeker Education': 'bg-green-50 text-green-700',
                    'Employer Branding': 'bg-rose-50 text-rose-700',
                  };
                  const funnelClass = funnelColors[t.funnelStage] ?? 'bg-slate-50 text-slate-600';
                  return (
                    <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 align-top">
                        <p className="text-xs font-medium text-slate-600 leading-snug">{t.relatedService}</p>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {t.recommendedPlatforms.map((p) => (
                            <span key={p} className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full">{p}</span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top">
                        <p className="font-semibold text-slate-900 text-sm leading-snug">{t.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{t.primaryGoal}</p>
                      </td>
                      <td className="px-4 py-3 align-top">
                        <span className={clsx('text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap', funnelClass)}>
                          {t.funnelStage}
                        </span>
                      </td>
                      <td className="px-4 py-3 align-top">
                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">{t.ctaExamples[0]}</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Funnel stage legend */}
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              { label: 'Awareness', cls: 'bg-blue-50 text-blue-700' },
              { label: 'Consideration', cls: 'bg-amber-50 text-amber-700' },
              { label: 'Lead Generation', cls: 'bg-indigo-50 text-indigo-700' },
              { label: 'Jobseeker Education', cls: 'bg-green-50 text-green-700' },
              { label: 'Employer Branding', cls: 'bg-rose-50 text-rose-700' },
            ].map(({ label, cls }) => (
              <span key={label} className={clsx('text-xs font-medium px-2 py-1 rounded-full', cls)}>{label}</span>
            ))}
            <span className="text-xs text-slate-400 self-center ml-1">← Funnel stages</span>
          </div>
        </div>
      )}
    </div>
  );
}
