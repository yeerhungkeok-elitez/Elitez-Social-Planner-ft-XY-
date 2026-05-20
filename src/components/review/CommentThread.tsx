'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { MessageSquare, CheckCircle, Trash2, Plus, Circle } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { ContentDraft, ReviewerComment, CommentSection } from '@/types';
import {
  addComment,
  toggleCommentResolved,
  deleteComment,
  getWorkspaceSettings,
} from '@/lib/storage';

interface CommentThreadProps {
  draft: ContentDraft;
  onUpdate: () => void;
}

const sectionOptions: { value: CommentSection; label: string }[] = [
  { value: 'general', label: 'General' },
  { value: 'hook', label: 'Hook' },
  { value: 'body', label: 'Caption / Body' },
  { value: 'cta', label: 'Call to Action' },
  { value: 'hashtags', label: 'Hashtags' },
  { value: 'visual', label: 'Visual Direction' },
];

const sectionColors: Record<CommentSection, string> = {
  general: 'bg-slate-100 text-slate-600',
  hook: 'bg-blue-100 text-blue-700',
  body: 'bg-indigo-100 text-indigo-700',
  cta: 'bg-amber-100 text-amber-700',
  hashtags: 'bg-purple-100 text-purple-700',
  visual: 'bg-pink-100 text-pink-700',
};

function CommentCard({
  comment,
  draftId,
  onUpdate,
}: {
  comment: ReviewerComment;
  draftId: string;
  onUpdate: () => void;
}) {
  const toggle = () => { toggleCommentResolved(draftId, comment.id); onUpdate(); };
  const remove = () => { deleteComment(draftId, comment.id); onUpdate(); };

  return (
    <div className={clsx('rounded-lg border p-3 space-y-2 transition-opacity', comment.resolved ? 'opacity-50 border-slate-100 bg-slate-50' : 'border-slate-200 bg-white')}>
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span className="text-xs font-semibold text-slate-700">{comment.author}</span>
            <span className={clsx('text-xs px-1.5 py-0.5 rounded-full font-medium', sectionColors[comment.section])}>
              {sectionOptions.find((s) => s.value === comment.section)?.label ?? comment.section}
            </span>
            {comment.resolved && (
              <span className="text-xs text-green-600 font-medium flex items-center gap-0.5">
                <CheckCircle className="w-3 h-3" /> Resolved
              </span>
            )}
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{comment.comment}</p>
          <p className="text-xs text-slate-400 mt-1">
            {format(new Date(comment.createdAt), 'dd MMM, HH:mm')}
          </p>
        </div>
      </div>
      <div className="flex gap-2 pt-0.5">
        <button
          onClick={toggle}
          className={clsx(
            'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md border transition-colors',
            comment.resolved
              ? 'text-slate-500 border-slate-200 hover:bg-slate-100'
              : 'text-green-600 border-green-200 hover:bg-green-50'
          )}
        >
          {comment.resolved ? <Circle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
          {comment.resolved ? 'Unresolve' : 'Resolve'}
        </button>
        <button
          onClick={remove}
          className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md border border-slate-200 text-red-500 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="w-3 h-3" />
          Delete
        </button>
      </div>
    </div>
  );
}

export function CommentThread({ draft, onUpdate }: CommentThreadProps) {
  const [section, setSection] = useState<CommentSection>('general');
  const [text, setText] = useState('');
  const [showResolved, setShowResolved] = useState(false);

  const comments = draft.reviewerComments ?? [];
  const active = comments.filter((c) => !c.resolved);
  const resolved = comments.filter((c) => c.resolved);

  const handleAdd = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const { creatorName } = getWorkspaceSettings();
    addComment(draft.id, { author: creatorName, comment: trimmed, section });
    setText('');
    onUpdate();
  };

  return (
    <div className="space-y-4">
      {/* Add comment */}
      <div className="space-y-2 border border-slate-200 rounded-lg p-3 bg-slate-50">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1">
          <Plus className="w-3 h-3" />
          Add Comment
        </p>
        <Select
          options={sectionOptions}
          value={section}
          onChange={(e) => setSection(e.target.value as CommentSection)}
        />
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="Write your feedback or note..."
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleAdd();
          }}
        />
        <div className="flex justify-end">
          <Button
            variant="primary"
            size="sm"
            icon={<MessageSquare className="w-3.5 h-3.5" />}
            onClick={handleAdd}
            disabled={!text.trim()}
          >
            Add Comment
          </Button>
        </div>
      </div>

      {/* Active comments */}
      {active.length === 0 && resolved.length === 0 && (
        <div className="text-center py-6 text-slate-400">
          <MessageSquare className="w-6 h-6 mx-auto mb-2 opacity-40" />
          <p className="text-xs">No comments yet. Add the first one above.</p>
        </div>
      )}

      {active.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Open ({active.length})
          </p>
          {active.map((c) => (
            <CommentCard key={c.id} comment={c} draftId={draft.id} onUpdate={onUpdate} />
          ))}
        </div>
      )}

      {/* Resolved comments (collapsible) */}
      {resolved.length > 0 && (
        <div>
          <button
            className="text-xs text-slate-400 hover:text-slate-600 font-medium mb-2"
            onClick={() => setShowResolved((v) => !v)}
          >
            {showResolved ? '▲' : '▼'} {resolved.length} resolved comment{resolved.length !== 1 ? 's' : ''}
          </button>
          {showResolved && (
            <div className="space-y-2">
              {resolved.map((c) => (
                <CommentCard key={c.id} comment={c} draftId={draft.id} onUpdate={onUpdate} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
