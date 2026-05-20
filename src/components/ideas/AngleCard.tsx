'use client';

import { useState } from 'react';
import { ArrowRight, FileText, Image, Video, Layout, ChevronDown, ChevronUp, Target, Eye, Users, AlertCircle, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ContentAngle, ContentFormat, FunnelStage } from '@/types';
import { clsx } from 'clsx';

const formatIcons: Record<ContentFormat, React.ReactNode> = {
  'Text Post': <FileText className="w-3 h-3" />,
  Carousel: <Layout className="w-3 h-3" />,
  'Short Video': <Video className="w-3 h-3" />,
  Infographic: <Image className="w-3 h-3" />,
};

const formatVariant: Record<ContentFormat, 'blue' | 'purple' | 'red' | 'green'> = {
  'Text Post': 'blue',
  Carousel: 'purple',
  'Short Video': 'red',
  Infographic: 'green',
};

const funnelConfig: Record<FunnelStage, { label: string; color: string }> = {
  Awareness: { label: 'Awareness', color: 'bg-sky-100 text-sky-700' },
  Consideration: { label: 'Consideration', color: 'bg-amber-100 text-amber-700' },
  'Lead Generation': { label: 'Lead Gen', color: 'bg-emerald-100 text-emerald-700' },
};

interface AngleCardProps {
  angle: ContentAngle;
  index: number;
  onSelect: (angle: ContentAngle) => void;
  loading?: boolean;
}

export function AngleCard({ angle, index, onSelect, loading }: AngleCardProps) {
  const [expanded, setExpanded] = useState(false);
  const hasExtras = angle.ctaDirection || angle.visualIdea || angle.audienceNote || angle.painPoint;

  return (
    <Card className="flex flex-col hover:border-indigo-200 hover:shadow-md transition-all duration-150">
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold shrink-0">
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 text-sm leading-snug">{angle.title}</h3>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <Badge variant={formatVariant[angle.suggestedFormat]} className="gap-1">
              {formatIcons[angle.suggestedFormat]}
              {angle.suggestedFormat}
            </Badge>
            {angle.funnelStage && (
              <span className={clsx('inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full', funnelConfig[angle.funnelStage].color)}>
                <TrendingUp className="w-2.5 h-2.5" />
                {funnelConfig[angle.funnelStage].label}
              </span>
            )}
            {angle.contentPillar && (
              <span className="text-xs text-slate-400 font-medium">{angle.contentPillar}</span>
            )}
          </div>
        </div>
      </div>

      {/* Core fields */}
      <div className="space-y-3 mb-3 flex-1">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Hook Idea</p>
          <p className="text-sm text-slate-700 leading-relaxed">{angle.hookIdea}</p>
        </div>

        <div className="bg-indigo-50 rounded-lg p-3">
          <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wide mb-1">Why This Works</p>
          <p className="text-sm text-slate-700 leading-relaxed">{angle.whyItWorks}</p>
        </div>
      </div>

      {/* Expandable extras */}
      {hasExtras && (
        <div className="mb-3">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 font-medium transition-colors"
          >
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {expanded ? 'Hide details' : 'Show pain point, CTA & visual notes'}
          </button>

          {expanded && (
            <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
              {angle.painPoint && (
                <div className="flex gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-0.5">Pain Point</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{angle.painPoint}</p>
                  </div>
                </div>
              )}
              {angle.ctaDirection && (
                <div className="flex gap-2">
                  <Target className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-0.5">CTA Direction</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{angle.ctaDirection}</p>
                  </div>
                </div>
              )}
              {angle.visualIdea && (
                <div className="flex gap-2">
                  <Eye className="w-3.5 h-3.5 text-purple-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-0.5">Visual Idea</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{angle.visualIdea}</p>
                  </div>
                </div>
              )}
              {angle.audienceNote && (
                <div className="flex gap-2">
                  <Users className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-0.5">Audience Note</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{angle.audienceNote}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Action */}
      <Button
        variant="primary"
        size="sm"
        className="w-full mt-auto"
        icon={<ArrowRight className="w-3.5 h-3.5" />}
        iconPosition="right"
        onClick={() => onSelect(angle)}
        disabled={loading}
        loading={loading}
      >
        Use This Angle
      </Button>
    </Card>
  );
}
