'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Sparkles, BookOpen, Tag, TrendingUp } from 'lucide-react';
import { Card, CardTitle, CardDescription } from '@/components/ui/Card';
import { IdeaForm } from '@/components/ideas/IdeaForm';
import { AngleCard } from '@/components/ideas/AngleCard';
import { ContentAngle, IdeaFormData } from '@/types';
import { generateAngles } from '@/lib/mockAI';
import { saveDraft, createBlankDraft, getBrandBrainOverrides } from '@/lib/storage';
import { getCampaignById } from '@/lib/campaignTemplates';
import type { CampaignTemplate } from '@/types';

function IdeasContent() {
  const router = useRouter();
  const params = useSearchParams();
  const campaignParam = params.get('campaign');
  const autoParam = params.get('auto');
  const signalParam = params.get('signal');
  const hookParam = params.get('hook');
  const topicParam = params.get('topic');
  const whyNowParam = params.get('whyNow');
  const serviceParam = params.get('service');
  const sourceNameParam = params.get('sourceName');

  const [loading, setLoading] = useState(false);
  const [angles, setAngles] = useState<ContentAngle[]>([]);
  const [formData, setFormData] = useState<IdeaFormData | null>(null);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [fallbackMsg, setFallbackMsg] = useState(false);
  const [campaign, setCampaign] = useState<CampaignTemplate | null>(null);
  const [initialValues, setInitialValues] = useState<Partial<IdeaFormData> | undefined>(undefined);

  useEffect(() => {
    if (signalParam && topicParam) {
      const prefill: Partial<IdeaFormData> = {
        topic: topicParam,
        platform: 'LinkedIn',
        audience: 'HR Leaders',
        goal: 'Awareness',
        tone: 'Professional',
        campaign: campaignParam ?? '',
      };
      setInitialValues(prefill);
    }
  }, [signalParam, topicParam, campaignParam]);

  useEffect(() => {
    if (!campaignParam || signalParam) return;
    const tmpl = getCampaignById(campaignParam);
    if (!tmpl) return;
    setCampaign(tmpl);
    const prefill: Partial<IdeaFormData> = {
      platform: tmpl.recommendedPlatforms[0],
      audience: tmpl.targetAudience,
      goal: tmpl.primaryGoal,
      tone: tmpl.defaultTone,
      campaign: tmpl.name,
    };
    setInitialValues(prefill);
  }, [campaignParam, signalParam]);

  useEffect(() => {
    if (autoParam === 'true' && campaign && initialValues) {
      const autoForm: IdeaFormData = {
        topic: campaign.suggestedTopics[0] ?? '',
        platform: initialValues.platform ?? 'LinkedIn',
        audience: initialValues.audience ?? '',
        goal: initialValues.goal ?? 'Awareness',
        tone: initialValues.tone ?? 'Professional',
        campaign: initialValues.campaign ?? '',
      };
      if (autoForm.topic && autoForm.audience) {
        handleGenerate(autoForm);
      }
    }
  }, [autoParam, campaign, initialValues]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleGenerate = async (data: IdeaFormData) => {
    setLoading(true);
    setAngles([]);
    setFallbackMsg(false);
    setFormData(data);
    try {
      let result: ContentAngle[];
      try {
        const res = await fetch('/api/ai/generate-angles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ form: data, brandBrain: getBrandBrainOverrides() }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        result = json.data;
        if (json.fallback) setFallbackMsg(true);
      } catch {
        result = await generateAngles(data);
        setFallbackMsg(true);
      }
      setAngles(result);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAngle = async (angle: ContentAngle) => {
    if (!formData) return;
    setSelectingId(angle.id);
    const draft = createBlankDraft({
      topic: formData.topic,
      platform: formData.platform,
      audience: formData.audience,
      goal: formData.goal,
      tone: formData.tone,
      campaign: formData.campaign,
      status: 'Idea',
      selectedAngle: angle,
      angles,
      campaignId: campaign?.id,
      campaignName: campaign?.name,
      campaignPillar: campaign?.contentPillars[0],
      campaignGoal: campaign?.primaryGoal,
      ...(signalParam ? {
        marketSignalId: signalParam,
        whyNow: whyNowParam ?? undefined,
        trendSourceType: 'manual',
        trendSourceName: sourceNameParam ?? undefined,
      } : {}),
    });
    saveDraft(draft);
    router.push(`/draft?id=${draft.id}`);
  };

  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-6 items-start">
      {/* Left: Form */}
      <div className="space-y-4">
        {/* Trend signal banner */}
        {signalParam && topicParam && (
          <Card className="bg-emerald-50 border-emerald-200">
            <div className="flex items-start gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wide">From Market Intelligence</p>
                <p className="text-sm font-semibold text-emerald-900 mt-0.5">{topicParam}</p>
                {hookParam && (
                  <p className="text-xs text-emerald-700 mt-1 italic">"{hookParam}"</p>
                )}
                {whyNowParam && (
                  <p className="text-xs text-emerald-700 mt-1">{whyNowParam}</p>
                )}
                {sourceNameParam && (
                  <p className="text-xs text-emerald-600 mt-1">Source: {sourceNameParam}</p>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Campaign banner */}
        {campaign && !signalParam && (
          <Card className="bg-indigo-50 border-indigo-200">
            <div className="flex items-start gap-2">
              <Tag className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-indigo-800 uppercase tracking-wide">Campaign Template</p>
                <p className="text-sm font-semibold text-indigo-900 mt-0.5">{campaign.name}</p>
                <p className="text-xs text-indigo-700 mt-1">{campaign.description}</p>
              </div>
            </div>
          </Card>
        )}

        <Card>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <CardTitle>Idea Generator</CardTitle>
              <CardDescription>
                Fill in the details and let AI generate content angles
              </CardDescription>
            </div>
          </div>
          <IdeaForm
            onGenerate={handleGenerate}
            loading={loading}
            initialValues={initialValues}
            suggestedTopics={campaign?.suggestedTopics}
          />
        </Card>

        {/* Tips card */}
        <Card className="bg-amber-50 border-amber-200">
          <div className="flex gap-2">
            <BookOpen className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-amber-800 mb-1">
                Tips for Better Results
              </p>
              <ul className="text-xs text-amber-700 space-y-1">
                <li>→ Be specific with your topic</li>
                <li>→ Define your audience clearly</li>
                <li>→ Check Brand Brain for Elitez angles</li>
                <li>→ Try different tones for the same topic</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>

      {/* Right: Results */}
      <div>
        {fallbackMsg && angles.length > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700 mb-4">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            AI generation unavailable — showing locally generated angles instead.
          </div>
        )}

        {!loading && angles.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-300 border-2 border-dashed border-slate-200 rounded-xl">
            <Sparkles className="w-10 h-10 mb-3" />
            <p className="text-sm text-slate-500 font-medium">
              Your content angles will appear here
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Fill in the form and click Generate
            </p>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4" />
            <p className="text-sm font-medium text-slate-600">
              Generating content ideas...
            </p>
            <p className="text-xs mt-1">
              AI is analysing your brief with Elitez brand context
            </p>
          </div>
        )}

        {!loading && angles.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-700">
                {angles.length} content angles generated
              </p>
              <p className="text-xs text-slate-400">
                Click "Use This Angle" to generate full drafts
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {angles.map((angle, i) => (
                <AngleCard
                  key={angle.id}
                  angle={angle}
                  index={i}
                  onSelect={handleSelectAngle}
                  loading={selectingId === angle.id}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function IdeasPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    }>
      <IdeasContent />
    </Suspense>
  );
}
