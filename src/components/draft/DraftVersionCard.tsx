'use client';

import { Check, Star } from 'lucide-react';
import { clsx } from 'clsx';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PostDraft, DraftVersionType, DraftScore } from '@/types';

const versionMeta: Record<
  DraftVersionType,
  { label: string; description: string; headerBg: string; headerBorder: string; scoreColor: string }
> = {
  professional: {
    label: 'Professional',
    description: 'Long-form LinkedIn thought leadership — ideal for decision-makers',
    headerBg: 'bg-blue-50',
    headerBorder: 'border-blue-100',
    scoreColor: 'text-blue-700',
  },
  punchy: {
    label: 'Short & Punchy',
    description: 'Bold, scannable short-form — built for scroll-stopping engagement',
    headerBg: 'bg-purple-50',
    headerBorder: 'border-purple-100',
    scoreColor: 'text-purple-700',
  },
  educational: {
    label: 'Educational',
    description: 'Structured guide format — earns saves, shares, and carousels',
    headerBg: 'bg-emerald-50',
    headerBorder: 'border-emerald-100',
    scoreColor: 'text-emerald-700',
  },
};

function ScoreDots({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          key={i}
          className={clsx(
            'w-1.5 h-1.5 rounded-full',
            i < score ? 'bg-indigo-500' : 'bg-slate-200'
          )}
        />
      ))}
      <span className="text-xs font-semibold text-slate-600 ml-1">{score}/10</span>
    </div>
  );
}

interface DraftVersionCardProps {
  version: DraftVersionType;
  draft: PostDraft;
  selected: boolean;
  onSelect: () => void;
  score?: DraftScore;
}

export function DraftVersionCard({ version, draft, selected, onSelect, score }: DraftVersionCardProps) {
  const meta = versionMeta[version];

  return (
    <Card
      padding="none"
      className={clsx(
        'flex flex-col transition-all duration-150',
        selected ? 'ring-2 ring-indigo-500 border-indigo-300' : 'hover:border-slate-300',
        score?.recommended && !selected && 'border-indigo-200'
      )}
    >
      {/* Recommended ribbon */}
      {score?.recommended && (
        <div className="bg-indigo-600 text-white text-xs font-semibold text-center py-1 rounded-t-xl flex items-center justify-center gap-1">
          <Star className="w-3 h-3" />
          Recommended for your goal
        </div>
      )}

      {/* Version header */}
      <div className={clsx('px-4 py-3 border-b', meta.headerBg, meta.headerBorder, !score?.recommended && 'rounded-t-xl')}>
        <div className="flex items-center justify-between mb-1">
          <p className={clsx('text-sm font-semibold', meta.scoreColor)}>{meta.label}</p>
          {selected && (
            <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
              <Check className="w-3 h-3 text-white" />
            </div>
          )}
        </div>
        <p className="text-xs text-slate-500">{meta.description}</p>
        {score && (
          <div className="mt-2 space-y-1">
            <ScoreDots score={score.score} />
            <p className="text-xs text-slate-500 italic">{score.bestFor}</p>
          </div>
        )}
      </div>

      {/* Draft content */}
      <div className="p-4 flex-1 space-y-3">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Hook</p>
          <p className="text-sm text-slate-800 font-medium leading-snug">{draft.hook}</p>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Caption Preview</p>
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line line-clamp-4">{draft.caption}</p>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">CTA</p>
          <p className="text-sm text-slate-600 italic">{draft.cta}</p>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Hashtags</p>
          <div className="flex flex-wrap gap-1">
            {draft.hashtags.slice(0, 4).map((tag) => (
              <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">{tag}</span>
            ))}
            {draft.hashtags.length > 4 && (
              <span className="text-xs text-slate-400">+{draft.hashtags.length - 4}</span>
            )}
          </div>
        </div>

        {score && (
          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Why this score</p>
            <p className="text-xs text-slate-600 leading-relaxed">{score.reason}</p>
          </div>
        )}
      </div>

      {/* Action */}
      <div className="p-4 pt-0">
        <Button
          variant={selected ? 'secondary' : score?.recommended ? 'primary' : 'outline'}
          size="sm"
          className="w-full"
          onClick={onSelect}
          icon={selected ? <Check className="w-3.5 h-3.5" /> : undefined}
        >
          {selected ? 'Selected' : 'Select This Version'}
        </Button>
      </div>
    </Card>
  );
}
