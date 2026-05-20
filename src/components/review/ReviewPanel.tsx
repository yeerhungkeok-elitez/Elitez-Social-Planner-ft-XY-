'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import {
  Send,
  CheckCircle,
  RotateCcw,
  XCircle,
  Globe,
  RefreshCw,
  Clock,
  ChevronDown,
  ChevronUp,
  User,
} from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Input } from '@/components/ui/Input';
import { ContentDraft, ContentStatus, ApprovalHistoryEntry } from '@/types';
import {
  submitForReview,
  approvePost,
  requestChanges,
  markPublished,
  reopenDraft,
  saveDraft,
  getDraftById,
} from '@/lib/storage';

interface ReviewPanelProps {
  draft: ContentDraft;
  onUpdate: () => void;
}

const actionLabels: Record<string, { label: string; color: string }> = {
  submitted_for_review: { label: 'Submitted for review', color: 'text-amber-600' },
  changes_requested: { label: 'Changes requested', color: 'text-rose-600' },
  approved: { label: 'Approved', color: 'text-green-600' },
  rejected: { label: 'Rejected', color: 'text-red-600' },
  marked_published: { label: 'Marked published', color: 'text-emerald-600' },
};

function HistoryEntry({ entry }: { entry: ApprovalHistoryEntry }) {
  const meta = actionLabels[entry.action] ?? { label: entry.action, color: 'text-slate-500' };
  return (
    <div className="flex gap-2.5 text-xs">
      <div className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-1.5 shrink-0" />
      <div>
        <span className={`font-semibold ${meta.color}`}>{meta.label}</span>
        {' '}
        <span className="text-slate-500">by {entry.actor}</span>
        {entry.note && (
          <p className="text-slate-600 mt-0.5 italic">"{entry.note}"</p>
        )}
        <p className="text-slate-400 mt-0.5">
          {format(new Date(entry.createdAt), 'dd MMM yyyy, HH:mm')}
        </p>
      </div>
    </div>
  );
}

const ALLOWED_NEXT: Partial<Record<ContentStatus, ContentStatus[]>> = {
  Draft: ['In Review'],
  'Changes Requested': ['In Review'],
  'In Review': ['Approved', 'Changes Requested'],
  Approved: ['Scheduled', 'Published'],
  Scheduled: ['Published'],
  Published: ['Draft'],
};

export function ReviewPanel({ draft, onUpdate }: ReviewPanelProps) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [reviewerInput, setReviewerInput] = useState(draft.assignedReviewer ?? '');

  const history = draft.approvalHistory ?? [];
  const allowed = ALLOWED_NEXT[draft.status] ?? [];

  const run = async (fn: () => void) => {
    setBusy(true);
    fn();
    setNote('');
    await new Promise((r) => setTimeout(r, 100));
    onUpdate();
    setBusy(false);
  };

  const handleReviewerBlur = () => {
    const current = getDraftById(draft.id);
    if (current && reviewerInput !== current.assignedReviewer) {
      saveDraft({ ...current, assignedReviewer: reviewerInput || undefined });
      onUpdate();
    }
  };

  return (
    <div className="space-y-4">
      {/* Assigned reviewer */}
      <div>
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1 mb-2">
          <User className="w-3 h-3" />
          Assigned Reviewer
        </label>
        <Input
          value={reviewerInput}
          onChange={(e) => setReviewerInput(e.target.value)}
          onBlur={handleReviewerBlur}
          placeholder="Reviewer name"
        />
      </div>

      {/* Review note */}
      <div>
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">
          Review Note (optional)
        </label>
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="Add a note for this action..."
        />
      </div>

      {/* Action buttons based on current status */}
      <div className="space-y-2">
        {(draft.status === 'Draft' || draft.status === 'Changes Requested') && (
          <Button
            variant="outline"
            size="sm"
            className="w-full text-amber-600 border-amber-200 hover:bg-amber-50"
            icon={<Send className="w-3.5 h-3.5" />}
            loading={busy}
            onClick={() => run(() => submitForReview(draft.id, note || undefined))}
          >
            Submit for Review
          </Button>
        )}

        {draft.status === 'In Review' && (
          <>
            <Button
              variant="outline"
              size="sm"
              className="w-full text-green-600 border-green-200 hover:bg-green-50"
              icon={<CheckCircle className="w-3.5 h-3.5" />}
              loading={busy}
              onClick={() => run(() => approvePost(draft.id, note || undefined))}
            >
              Approve
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full text-rose-600 border-rose-200 hover:bg-rose-50"
              icon={<RotateCcw className="w-3.5 h-3.5" />}
              loading={busy}
              onClick={() => run(() => requestChanges(draft.id, note || undefined))}
            >
              Request Changes
            </Button>
          </>
        )}

        {(draft.status === 'Approved' || draft.status === 'Scheduled') && (
          <Button
            variant="outline"
            size="sm"
            className="w-full text-emerald-600 border-emerald-200 hover:bg-emerald-50"
            icon={<Globe className="w-3.5 h-3.5" />}
            loading={busy}
            onClick={() => run(() => markPublished(draft.id))}
          >
            Mark as Published
          </Button>
        )}

        {draft.status === 'Published' && (
          <Button
            variant="outline"
            size="sm"
            className="w-full text-slate-600 border-slate-200 hover:bg-slate-50"
            icon={<RefreshCw className="w-3.5 h-3.5" />}
            loading={busy}
            onClick={() => run(() => reopenDraft(draft.id))}
          >
            Reopen as Draft
          </Button>
        )}

        {!allowed.length && draft.status === 'Idea' && (
          <p className="text-xs text-slate-400 text-center py-2">
            Generate a draft first to start the review workflow.
          </p>
        )}
      </div>

      {/* Timestamps */}
      <div className="space-y-1 text-xs text-slate-400 border-t border-slate-100 pt-3">
        {draft.lastReviewedAt && (
          <p className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Reviewed {format(new Date(draft.lastReviewedAt), 'dd MMM, HH:mm')}
          </p>
        )}
        {draft.approvedAt && (
          <p className="flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-green-500" />
            Approved {format(new Date(draft.approvedAt), 'dd MMM, HH:mm')}
          </p>
        )}
        {draft.publishedAt && (
          <p className="flex items-center gap-1">
            <Globe className="w-3 h-3 text-emerald-500" />
            Published {format(new Date(draft.publishedAt), 'dd MMM, HH:mm')}
          </p>
        )}
      </div>

      {/* Approval history */}
      {history.length > 0 && (
        <div className="border-t border-slate-100 pt-3">
          <button
            className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 w-full text-left"
            onClick={() => setShowHistory((v) => !v)}
          >
            <Clock className="w-3 h-3" />
            History ({history.length})
            {showHistory ? <ChevronUp className="w-3 h-3 ml-auto" /> : <ChevronDown className="w-3 h-3 ml-auto" />}
          </button>
          {showHistory && (
            <div className="space-y-3 pl-1">
              {[...history].reverse().map((entry) => (
                <HistoryEntry key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
