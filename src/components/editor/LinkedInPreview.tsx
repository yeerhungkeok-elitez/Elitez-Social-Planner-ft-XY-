'use client';

import { useState } from 'react';
import { ThumbsUp, MessageSquare, Repeat2, Send, Globe, MoreHorizontal } from 'lucide-react';
import { PostDraft } from '@/types';

interface LinkedInPreviewProps {
  post: PostDraft;
  authorName?: string;
  authorTitle?: string;
  attachedImages?: string[];
}

const MAX_COLLAPSED_LENGTH = 280;

export function LinkedInPreview({
  post,
  authorName = 'Elitez Group',
  authorTitle = 'Regional HR Solutions • Singapore',
  attachedImages = [],
}: LinkedInPreviewProps) {
  const [expanded, setExpanded] = useState(false);

  const fullText = [post.hook, post.caption, post.cta, post.hashtags.join(' ')].filter(Boolean).join('\n\n');
  const isLong = fullText.length > MAX_COLLAPSED_LENGTH;
  const displayText = expanded || !isLong ? fullText : fullText.slice(0, MAX_COLLAPSED_LENGTH) + '…';

  // Render text with basic hashtag highlighting
  const renderText = (text: string) => {
    return text.split(/(\s+)/).map((word, i) => {
      if (word.startsWith('#')) {
        return (
          <span key={i} className="text-[#0A66C2] cursor-pointer hover:underline">
            {word}
          </span>
        );
      }
      if (word.startsWith('→') || word.startsWith('⚡') || word.startsWith('✅') || word.startsWith('📌') || word.startsWith('1️⃣') || word.startsWith('2️⃣') || word.startsWith('3️⃣') || word.startsWith('4️⃣')) {
        return <span key={i}>{word}</span>;
      }
      return <span key={i}>{word}</span>;
    });
  };

  return (
    <div className="max-w-[552px] mx-auto">
      {/* LinkedIn-style container */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden font-sans">
        {/* Post header */}
        <div className="p-3 sm:p-4">
          <div className="flex items-start gap-2.5">
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center shrink-0 text-white font-bold text-sm">
              EL
            </div>
            {/* Author info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#000000E6] leading-tight truncate">{authorName}</p>
              <p className="text-xs text-[#00000099] leading-tight truncate">{authorTitle}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <p className="text-xs text-[#00000099]">Just now •</p>
                <Globe className="w-3 h-3 text-[#00000099]" />
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button className="text-[#0A66C2] text-sm font-semibold hover:underline">+ Follow</button>
              <button className="text-[#00000099] hover:text-[#000000E6]">
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Post text */}
        <div className="px-3 sm:px-4 pb-3">
          <div className="text-sm text-[#000000E6] leading-relaxed whitespace-pre-wrap break-words">
            {renderText(displayText)}
          </div>
          {isLong && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-sm text-[#00000099] font-semibold hover:text-[#000000E6] mt-1"
            >
              {expanded ? '…see less' : '…see more'}
            </button>
          )}
        </div>

        {/* Image preview */}
        {attachedImages.length > 0 && (
          <div className={`${attachedImages.length === 1 ? '' : 'grid grid-cols-2 gap-0.5'}`}>
            {attachedImages.slice(0, 4).map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={src}
                alt={`Post image ${i + 1}`}
                className={`w-full object-cover ${attachedImages.length === 1 ? 'max-h-80' : 'h-40'}`}
              />
            ))}
          </div>
        )}

        {/* Visual direction reminder (non-image posts) */}
        {attachedImages.length === 0 && post.visualDirection && (
          <div className="mx-3 sm:mx-4 mb-3 border border-dashed border-slate-200 rounded-lg p-3 bg-slate-50">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Visual Direction</p>
            <p className="text-xs text-slate-600 italic leading-relaxed">{post.visualDirection}</p>
          </div>
        )}

        {/* Engagement bar */}
        <div className="px-3 sm:px-4 py-1 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs text-[#00000099] py-1">
            <span className="flex items-center gap-1">
              <span>👍</span>
              <span className="hover:underline cursor-pointer">Be the first to react</span>
            </span>
            <span className="hover:underline cursor-pointer">0 comments</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="px-1 pb-1 border-t border-slate-100">
          <div className="grid grid-cols-4">
            {[
              { icon: ThumbsUp, label: 'Like' },
              { icon: MessageSquare, label: 'Comment' },
              { icon: Repeat2, label: 'Repost' },
              { icon: Send, label: 'Send' },
            ].map(({ icon: Icon, label }) => (
              <button
                key={label}
                className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-[#00000099] hover:bg-slate-50 rounded-lg transition-colors"
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400 mt-2">
        Preview only — actual formatting may vary on LinkedIn
      </p>
    </div>
  );
}
