'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { DraftVersionCard } from '@/components/draft/DraftVersionCard';
import { ContentDraft, DraftScore, DraftVersionType, DraftVersions } from '@/types';
import { getDraftById, saveDraft, getBrandBrainOverrides } from '@/lib/storage';
import { generateDraftVersions, scoreDraftVersions } from '@/lib/mockAI';

function DraftContent() {
  const router = useRouter();
  const params = useSearchParams();
  const draftId = params.get('id');

  const [draft, setDraft] = useState<ContentDraft | null>(null);
  const [versions, setVersions] = useState<DraftVersions | null>(null);
  const [scores, setScores] = useState<DraftScore[]>([]);
  const [selected, setSelected] = useState<DraftVersionType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fallbackMsg, setFallbackMsg] = useState(false);

  useEffect(() => {
    if (!draftId) { router.push('/ideas'); return; }
    const d = getDraftById(draftId);
    if (!d) { router.push('/ideas'); return; }
    setDraft(d);

    const s = scoreDraftVersions(d.goal, d.platform);
    setScores(s);

    if (d.versions) {
      setVersions(d.versions);
      setSelected(d.selectedVersion || null);
      setLoading(false);
    } else {
      const form = {
        topic: d.topic,
        platform: d.platform,
        audience: d.audience,
        goal: d.goal,
        tone: d.tone,
        campaign: d.campaign,
      };
      (async () => {
        let v: DraftVersions;
        try {
          const res = await fetch('/api/ai/generate-drafts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              angle: d.selectedAngle,
              form,
              brandBrain: getBrandBrainOverrides(),
            }),
          });
          const json = await res.json();
          if (!res.ok) throw new Error(json.error);
          v = json.data;
          if (json.fallback) setFallbackMsg(true);
        } catch {
          v = await generateDraftVersions(d.selectedAngle!, form);
          setFallbackMsg(true);
        }
        setVersions(v);
        setLoading(false);
        const updated = { ...d, versions: v, scores: s };
        saveDraft(updated);
        setDraft(updated);
      })();
    }
  }, [draftId, router]);

  const handleContinue = async () => {
    if (!draft || !versions || !selected) return;
    setSaving(true);
    const updated: ContentDraft = {
      ...draft,
      versions,
      scores,
      selectedVersion: selected,
      editedDraft: { ...versions[selected] },
      status: 'Draft',
    };
    saveDraft(updated);
    router.push(`/editor/${draft.id}`);
  };

  if (!draft) return null;

  const recommendedVersion = scores.find((s) => s.recommended)?.version;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <button
            onClick={() => router.push('/ideas')}
            className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Ideas
          </button>
          <h2 className="text-lg font-semibold text-slate-900">{draft.topic}</h2>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <Badge variant="blue">{draft.platform}</Badge>
            <Badge variant="slate">{draft.goal}</Badge>
            <Badge variant="slate">{draft.tone}</Badge>
            <StatusBadge status={draft.status} />
          </div>
        </div>
        <Button
          variant="primary"
          icon={<ArrowRight className="w-4 h-4" />}
          iconPosition="right"
          disabled={!selected || saving}
          loading={saving}
          onClick={handleContinue}
        >
          Edit Selected
        </Button>
      </div>

      {/* Selected angle */}
      {draft.selectedAngle && (
        <Card className="bg-indigo-50 border-indigo-200">
          <div className="flex gap-3">
            <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wide mb-0.5">Selected Angle</p>
              <p className="text-sm font-semibold text-indigo-900">{draft.selectedAngle.title}</p>
              <p className="text-sm text-indigo-700 mt-0.5">{draft.selectedAngle.hookIdea}</p>
            </div>
          </div>
        </Card>
      )}

      {fallbackMsg && !loading && (
        <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          AI generation unavailable — showing locally generated drafts instead.
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4" />
          <p className="text-sm font-medium text-slate-600">Generating 3 draft versions...</p>
          <p className="text-xs text-slate-400 mt-1">Professional · Punchy · Educational</p>
        </div>
      )}

      {!loading && versions && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-sm text-slate-600">
              Select the version that fits best. You can edit every line in the next step.
            </p>
            {recommendedVersion && (
              <p className="text-xs text-indigo-600 font-medium">
                ★ Recommended for <strong>{draft.goal}</strong>: {recommendedVersion.charAt(0).toUpperCase() + recommendedVersion.slice(1)}
              </p>
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {(['professional', 'punchy', 'educational'] as DraftVersionType[]).map((v) => (
              <DraftVersionCard
                key={v}
                version={v}
                draft={versions[v]}
                selected={selected === v}
                onSelect={() => setSelected((prev) => (prev === v ? null : v))}
                score={scores.find((s) => s.version === v)}
              />
            ))}
          </div>

          {selected && (
            <div className="flex justify-end">
              <Button
                variant="primary"
                size="lg"
                icon={<ArrowRight className="w-4 h-4" />}
                iconPosition="right"
                loading={saving}
                onClick={handleContinue}
              >
                Edit "{selected.charAt(0).toUpperCase() + selected.slice(1)}" Version
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function DraftPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    }>
      <DraftContent />
    </Suspense>
  );
}
