'use client';

import { useState, useEffect } from 'react';
import { Sparkles, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { IdeaFormData, Platform, ContentGoal, ContentTone } from '@/types';

const platforms: { value: Platform; label: string }[] = [
  { value: 'LinkedIn', label: 'LinkedIn' },
  { value: 'Facebook', label: 'Facebook' },
  { value: 'Instagram', label: 'Instagram' },
  { value: 'Xiaohongshu', label: 'Xiaohongshu' },
];

const goals: { value: ContentGoal; label: string }[] = [
  { value: 'Awareness', label: 'Brand Awareness' },
  { value: 'Lead Generation', label: 'Lead Generation' },
  { value: 'Employer Branding', label: 'Employer Branding' },
  { value: 'Jobseeker Education', label: 'Jobseeker Education' },
  { value: 'Recruitment Marketing', label: 'Recruitment Marketing' },
];

const tones: { value: ContentTone; label: string }[] = [
  { value: 'Professional', label: 'Professional' },
  { value: 'Educational', label: 'Educational' },
  { value: 'Bold', label: 'Bold & Direct' },
  { value: 'Friendly', label: 'Friendly & Warm' },
  { value: 'Thought Leadership', label: 'Thought Leadership' },
];

interface IdeaFormProps {
  onGenerate: (data: IdeaFormData) => void;
  loading: boolean;
  initialValues?: Partial<IdeaFormData>;
  suggestedTopics?: string[];
}

export function IdeaForm({ onGenerate, loading, initialValues, suggestedTopics }: IdeaFormProps) {
  const [form, setForm] = useState<IdeaFormData>({
    topic: '',
    platform: 'LinkedIn',
    audience: '',
    goal: 'Awareness',
    tone: 'Professional',
    campaign: '',
    ...initialValues,
  });
  const [showSuggestions, setShowSuggestions] = useState(!!suggestedTopics?.length);

  useEffect(() => {
    if (initialValues) {
      setForm((prev) => ({ ...prev, ...initialValues }));
    }
  }, [JSON.stringify(initialValues)]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof IdeaFormData>(key: K, value: IdeaFormData[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.topic.trim() || !form.audience.trim()) return;
    onGenerate(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Suggested topics */}
      {suggestedTopics && suggestedTopics.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowSuggestions((v) => !v)}
            className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 mb-2"
          >
            <Sparkles className="w-3 h-3" />
            Suggested Topics
            <ChevronDown className={`w-3 h-3 transition-transform ${showSuggestions ? 'rotate-180' : ''}`} />
          </button>
          {showSuggestions && (
            <div className="flex flex-wrap gap-1.5 mb-3 p-3 bg-indigo-50 border border-indigo-100 rounded-lg">
              {suggestedTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => set('topic', topic)}
                  className={`text-xs px-2.5 py-1.5 rounded-md border font-medium transition-colors text-left ${
                    form.topic === topic
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <Input
        label="Topic or Theme"
        placeholder="e.g. How EOR helps companies expand in SEA"
        value={form.topic}
        onChange={(e) => set('topic', e.target.value)}
        required
      />

      <Select
        label="Platform"
        options={platforms}
        value={form.platform}
        onChange={(e) => set('platform', e.target.value as Platform)}
      />

      <Input
        label="Target Audience"
        placeholder="e.g. HR Managers, SME Business Owners"
        value={form.audience}
        onChange={(e) => set('audience', e.target.value)}
        required
      />

      <Select
        label="Content Goal"
        options={goals}
        value={form.goal}
        onChange={(e) => set('goal', e.target.value as ContentGoal)}
      />

      <Select
        label="Brand Tone"
        options={tones}
        value={form.tone}
        onChange={(e) => set('tone', e.target.value as ContentTone)}
      />

      <Input
        label="Campaign Name (optional)"
        placeholder="e.g. Q2 EOR Push"
        value={form.campaign}
        onChange={(e) => set('campaign', e.target.value)}
      />

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={loading}
        icon={<Sparkles className="w-4 h-4" />}
        className="w-full mt-2"
      >
        {loading ? 'Generating Ideas...' : 'Generate Content Ideas'}
      </Button>
    </form>
  );
}
