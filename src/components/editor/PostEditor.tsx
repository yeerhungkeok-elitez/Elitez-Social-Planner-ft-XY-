'use client';

import { useState } from 'react';
import { RefreshCw, Copy, Check, Briefcase, VolumeX, Scissors, Zap, GraduationCap, LayoutGrid } from 'lucide-react';
import { clsx } from 'clsx';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PostDraft, ContentDraft, TransformAction } from '@/types';
import { regenerateSection, transformSection } from '@/lib/mockAI';
import { copyToClipboard, getActiveDraft } from '@/lib/export';
import { getBrandBrainOverrides } from '@/lib/storage';

interface PostEditorProps {
  draft: ContentDraft;
  onChange: (post: PostDraft) => void;
  disabled?: boolean;
}

type Section = keyof PostDraft;

const transformButtons: { action: TransformAction; label: string; icon: React.ReactNode; color: string }[] = [
  { action: 'make-professional', label: 'More Professional', icon: <Briefcase className="w-3 h-3" />, color: 'text-blue-600 hover:bg-blue-50' },
  { action: 'make-less-selling', label: 'Less Salesy', icon: <VolumeX className="w-3 h-3" />, color: 'text-slate-600 hover:bg-slate-50' },
  { action: 'shorten', label: 'Shorten', icon: <Scissors className="w-3 h-3" />, color: 'text-purple-600 hover:bg-purple-50' },
  { action: 'stronger-cta', label: 'Stronger CTA', icon: <Zap className="w-3 h-3" />, color: 'text-amber-600 hover:bg-amber-50' },
  { action: 'make-educational', label: 'Make Educational', icon: <GraduationCap className="w-3 h-3" />, color: 'text-indigo-600 hover:bg-indigo-50' },
  { action: 'carousel-outline', label: 'Carousel Outline', icon: <LayoutGrid className="w-3 h-3" />, color: 'text-rose-600 hover:bg-rose-50' },
];

export function PostEditor({ draft, onChange, disabled = false }: PostEditorProps) {
  const post = getActiveDraft(draft) || {
    hook: '',
    caption: '',
    cta: '',
    hashtags: [],
    visualDirection: '',
  };

  const [regenerating, setRegenerating] = useState<Section | null>(null);
  const [transforming, setTransforming] = useState<string | null>(null); // 'section-action'
  const [copied, setCopied] = useState(false);
  const [fallbackMsg, setFallbackMsg] = useState<string | null>(null);

  const update = (field: Section, value: PostDraft[Section]) => {
    onChange({ ...post, [field]: value });
  };

  const handleRegenerate = async (section: Section) => {
    setRegenerating(section);
    setFallbackMsg(null);
    const ctx = {
      topic: draft.topic,
      platform: draft.platform,
      audience: draft.audience,
      tone: draft.tone,
    };
    try {
      let result: string | string[];
      try {
        const res = await fetch('/api/ai/regenerate-section', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ section, current: post, ctx, brandBrain: getBrandBrainOverrides() }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        result = json.data;
        if (json.fallback) setFallbackMsg('AI unavailable — using local fallback.');
      } catch {
        result = await regenerateSection(section, post, ctx);
        setFallbackMsg('AI unavailable — using local fallback.');
      }
      if (section === 'hashtags' && Array.isArray(result)) {
        update('hashtags', result);
      } else if (typeof result === 'string') {
        update(section, result);
      }
    } finally {
      setRegenerating(null);
    }
  };

  const handleTransform = async (action: TransformAction, section: 'hook' | 'caption' | 'cta') => {
    const key = `${section}-${action}`;
    setTransforming(key);
    setFallbackMsg(null);
    const ctx = {
      topic: draft.topic,
      platform: draft.platform,
      audience: draft.audience,
    };
    try {
      const currentText = post[section] as string;
      let result: string;
      try {
        const res = await fetch('/api/ai/transform', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, text: currentText, section, ctx, brandBrain: getBrandBrainOverrides() }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        result = json.data;
        if (json.fallback) setFallbackMsg('AI unavailable — using local fallback.');
      } catch {
        result = await transformSection(action, currentText, section, ctx);
        setFallbackMsg('AI unavailable — using local fallback.');
      }
      update(section, result);
    } finally {
      setTransforming(null);
    }
  };

  const handleCopyAll = async () => {
    const full = `${post.hook}\n\n${post.caption}\n\n${post.cta}\n\n${post.hashtags.join(' ')}`;
    await copyToClipboard(full);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isAnyLoading = !!regenerating || !!transforming || disabled;

  const SectionHeader = ({ label, section, hint }: { label: string; section: Section; hint?: string }) => (
    <div className="flex items-center justify-between mb-2">
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
        {hint && <p className="text-xs text-slate-400">{hint}</p>}
      </div>
      <button
        onClick={() => handleRegenerate(section)}
        disabled={isAnyLoading}
        className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium disabled:opacity-40 transition-colors px-2 py-1 rounded hover:bg-indigo-50"
      >
        <RefreshCw className={clsx('w-3 h-3', regenerating === section && 'animate-spin')} />
        Regenerate
      </button>
    </div>
  );

  const TransformBar = ({ section }: { section: 'hook' | 'caption' | 'cta' }) => (
    <div className="flex flex-wrap gap-1 mt-1.5 mb-2">
      {transformButtons.map(({ action, label, icon, color }) => {
        const key = `${section}-${action}`;
        const isLoading = transforming === key;
        return (
          <button
            key={action}
            onClick={() => handleTransform(action, section)}
            disabled={isAnyLoading}
            className={clsx(
              'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md border border-slate-200 transition-colors disabled:opacity-40',
              color
            )}
          >
            {isLoading ? (
              <RefreshCw className="w-3 h-3 animate-spin" />
            ) : icon}
            {label}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      {fallbackMsg && (
        <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
          <RefreshCw className="w-3.5 h-3.5 shrink-0" />
          {fallbackMsg}
        </div>
      )}

      {/* Copy All */}
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          icon={copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          onClick={handleCopyAll}
        >
          {copied ? 'Copied!' : 'Copy Full Caption'}
        </Button>
      </div>

      {/* Hook */}
      <div>
        <SectionHeader label="Hook" section="hook" hint="First line — make it stop the scroll" />
        <TransformBar section="hook" />
        <Textarea
          value={post.hook}
          onChange={(e) => update('hook', e.target.value)}
          rows={3}
          className="font-medium"
          placeholder="Your attention-grabbing opening line..."
        />
      </div>

      {/* Caption */}
      <div>
        <SectionHeader label="Caption / Body" section="caption" hint="Main content of the post" />
        <TransformBar section="caption" />
        <Textarea
          value={post.caption}
          onChange={(e) => update('caption', e.target.value)}
          rows={12}
          placeholder="Main post content..."
          className="font-mono text-xs leading-relaxed"
        />
      </div>

      {/* CTA */}
      <div>
        <SectionHeader label="Call to Action" section="cta" hint="Tell them what to do next" />
        <TransformBar section="cta" />
        <Textarea
          value={post.cta}
          onChange={(e) => update('cta', e.target.value)}
          rows={2}
          placeholder="Your call to action..."
        />
      </div>

      {/* Hashtags */}
      <div>
        <SectionHeader label="Hashtags" section="hashtags" hint="Space-separated" />
        <Input
          value={post.hashtags.join(' ')}
          onChange={(e) =>
            update('hashtags', e.target.value.split(/\s+/).filter(Boolean).map((t) => (t.startsWith('#') ? t : `#${t}`)))
          }
          placeholder="#HR #SoutheastAsia #ElitezGroup"
        />
        <div className="flex flex-wrap gap-1 mt-2">
          {post.hashtags.map((tag, i) => (
            <span key={i} className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">{tag}</span>
          ))}
        </div>
      </div>

      {/* Visual Direction */}
      <div>
        <SectionHeader label="Visual Direction" section="visualDirection" hint="Brief for your designer or content creator" />
        <Textarea
          value={post.visualDirection}
          onChange={(e) => update('visualDirection', e.target.value)}
          rows={3}
          placeholder="Describe the visual style, layout, images..."
        />
      </div>
    </div>
  );
}
