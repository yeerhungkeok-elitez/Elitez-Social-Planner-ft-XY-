'use client';

import { ExternalLink, Copy, Check, Lock } from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const platforms = [
  {
    name: 'LinkedIn',
    color: 'bg-blue-700',
    textColor: 'text-blue-700',
    borderColor: 'border-blue-200',
    bgLight: 'bg-blue-50',
    emoji: '💼',
    description: 'Professional network — ideal for B2B content, thought leadership, and employer branding.',
    manualUrl: 'https://www.linkedin.com',
    status: 'Manual Only',
    statusVariant: 'amber' as const,
    apiNote: 'LinkedIn API v2 integration can be connected here in a future release. This will allow scheduling and auto-publishing directly from this studio.',
    bestFor: ['B2B decision makers', 'Thought leadership', 'Employer branding', 'HR industry content'],
    charLimit: '3,000 characters',
  },
  {
    name: 'Facebook',
    color: 'bg-blue-600',
    textColor: 'text-blue-600',
    borderColor: 'border-blue-200',
    bgLight: 'bg-blue-50',
    emoji: '📘',
    description: 'Community-driven platform — great for business pages, jobseeker content, and awareness campaigns.',
    manualUrl: 'https://www.facebook.com',
    status: 'Manual Only',
    statusVariant: 'amber' as const,
    apiNote: 'Facebook/Meta Graph API integration can be added here in a future release to enable direct scheduling and publishing to your Facebook Page.',
    bestFor: ['Awareness campaigns', 'Community building', 'Jobseeker content', 'SME audience'],
    charLimit: '63,206 characters',
  },
  {
    name: 'Instagram',
    color: 'bg-gradient-to-br from-purple-600 to-pink-500',
    textColor: 'text-pink-600',
    borderColor: 'border-pink-200',
    bgLight: 'bg-pink-50',
    emoji: '📸',
    description: 'Visual-first platform — best for carousels, reels, and short-form employer branding content.',
    manualUrl: 'https://www.instagram.com',
    status: 'Manual Only',
    statusVariant: 'amber' as const,
    apiNote: 'Instagram Graph API (via Meta Business Suite) integration can be added here in a future release to enable post scheduling.',
    bestFor: ['Visual content', 'Carousels', 'Jobseeker tips', 'Culture & lifestyle'],
    charLimit: '2,200 characters',
  },
  {
    name: 'Xiaohongshu',
    color: 'bg-red-600',
    textColor: 'text-red-600',
    borderColor: 'border-red-200',
    bgLight: 'bg-red-50',
    emoji: '📕',
    description: 'Chinese social media platform — lifestyle and authentic storytelling for Chinese-market audiences.',
    manualUrl: 'https://www.xiaohongshu.com',
    status: 'Coming Soon',
    statusVariant: 'slate' as const,
    apiNote: 'Xiaohongshu API support is planned for a future phase. This will require a verified business account and API access approval from Xiaohongshu.',
    bestFor: ['Chinese market', 'Authentic stories', 'Lifestyle integration', 'SEA Chinese communities'],
    charLimit: '1,000 characters',
  },
];

interface SocialConnectorsProps {
  lastCaptionText?: string;
}

export function SocialConnectors({ lastCaptionText }: SocialConnectorsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!lastCaptionText) return;
    await navigator.clipboard.writeText(lastCaptionText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Explanation banner */}
      <Card className="bg-indigo-50 border-indigo-200">
        <div className="flex gap-3">
          <Lock className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-indigo-900">
              MVP: Manual Publishing Mode
            </p>
            <p className="text-sm text-indigo-700 mt-1">
              Direct API publishing is planned for a future release. For now, use this studio to write, edit, and approve your content — then copy the caption and publish manually on each platform. API integrations will be added per platform below.
            </p>
            {lastCaptionText && (
              <Button
                variant="primary"
                size="sm"
                className="mt-3"
                icon={
                  copied ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )
                }
                onClick={handleCopy}
              >
                {copied ? 'Copied!' : 'Copy Last Draft Caption'}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Manual publishing steps */}
      <Card>
        <p className="text-sm font-semibold text-slate-900 mb-4">
          How to Publish Manually
        </p>
        <ol className="space-y-3">
          {[
            'Open your draft in the Content Editor',
            'Click "Copy Full Caption" to copy the hook, body, CTA, and hashtags',
            'Open the platform in a new tab using the links below',
            'Create a new post and paste your caption',
            'Add your image or creative (download from the editor)',
            'Set your preferred time and publish or schedule',
            'Come back here and update the status to "Published"',
          ].map((step, i) => (
            <li key={i} className="flex gap-3 text-sm text-slate-600">
              <span className="w-5 h-5 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </Card>

      {/* Platform cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        {platforms.map((platform) => (
          <Card
            key={platform.name}
            className={`border ${platform.borderColor}`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{platform.emoji}</span>
                <p className="font-semibold text-slate-900">{platform.name}</p>
              </div>
              <Badge variant={platform.statusVariant}>{platform.status}</Badge>
            </div>

            <p className="text-sm text-slate-600 mb-3">{platform.description}</p>

            <div className={`rounded-lg p-3 mb-3 ${platform.bgLight}`}>
              <p className={`text-xs font-semibold uppercase tracking-wide mb-2 ${platform.textColor}`}>
                Best For
              </p>
              <div className="flex flex-wrap gap-1.5">
                {platform.bestFor.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs bg-white text-slate-600 px-2 py-0.5 rounded-full border border-slate-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Caption limit: {platform.charLimit}
              </p>
            </div>

            <div className="bg-slate-50 rounded-lg p-3 mb-3 border border-dashed border-slate-200">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                API Integration (Future)
              </p>
              <p className="text-xs text-slate-500">{platform.apiNote}</p>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="w-full"
              icon={<ExternalLink className="w-3.5 h-3.5" />}
              iconPosition="right"
              onClick={() => window.open(platform.manualUrl, '_blank')}
            >
              Open {platform.name}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
