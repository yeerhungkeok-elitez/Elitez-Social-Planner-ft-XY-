'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { GitCommit, RotateCcw, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '@/components/ui/Button';
import { ContentDraft, VersionSnapshot } from '@/types';
import { saveVersion, restoreVersion, getWorkspaceSettings } from '@/lib/storage';

interface VersionHistoryProps {
  draft: ContentDraft;
  onUpdate: () => void;
}

function VersionCard({
  snapshot,
  current,
  draftId,
  onRestore,
}: {
  snapshot: VersionSnapshot;
  current: ContentDraft;
  draftId: string;
  onRestore: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const handleRestore = () => {
    if (!confirm(`Restore "${snapshot.snapshotTitle}"? Your current edits will be overwritten.`)) return;
    setRestoring(true);
    restoreVersion(draftId, snapshot.id);
    onRestore();
    setRestoring(false);
  };

  const currentHook = current.editedDraft?.hook ?? '';
  const isDifferent = snapshot.hook !== currentHook || snapshot.caption !== (current.editedDraft?.caption ?? '');

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden">
      <div className="flex items-start gap-2 p-3">
        <GitCommit className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800">{snapshot.snapshotTitle}</p>
          <p className="text-xs text-slate-400 mt-0.5">
            {format(new Date(snapshot.createdAt), 'dd MMM yyyy, HH:mm')} · by {snapshot.createdBy}
          </p>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-400 transition-colors"
            title="Preview"
          >
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleRestore}
            disabled={restoring || !isDifferent}
            className={clsx(
              'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded border transition-colors',
              isDifferent
                ? 'text-indigo-600 border-indigo-200 hover:bg-indigo-50'
                : 'text-slate-300 border-slate-100 cursor-not-allowed'
            )}
            title={isDifferent ? 'Restore this version' : 'Already current version'}
          >
            <RotateCcw className="w-3 h-3" />
            Restore
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 p-3 bg-slate-50 space-y-2">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Hook</p>
            <p className="text-xs text-slate-700 leading-relaxed line-clamp-3">{snapshot.hook || '—'}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Caption (preview)</p>
            <p className="text-xs text-slate-700 leading-relaxed line-clamp-4">{snapshot.caption || '—'}</p>
          </div>
          {snapshot.cta && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">CTA</p>
              <p className="text-xs text-slate-700">{snapshot.cta}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function VersionHistory({ draft, onUpdate }: VersionHistoryProps) {
  const [saving, setSaving] = useState(false);
  const history = [...(draft.versionHistory ?? [])].reverse();

  const handleSave = () => {
    const title = window.prompt('Version name (e.g. "Before review edits", "v2 shorter hook"):');
    if (!title?.trim()) return;
    setSaving(true);
    const { creatorName } = getWorkspaceSettings();
    const ok = saveVersion(draft.id, title.trim(), creatorName);
    if (!ok) alert('No edited draft to snapshot. Make some edits first.');
    onUpdate();
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1">
          <BookOpen className="w-3.5 h-3.5" />
          {history.length} snapshot{history.length !== 1 ? 's' : ''}
        </p>
        <Button
          variant="outline"
          size="sm"
          icon={<GitCommit className="w-3.5 h-3.5" />}
          onClick={handleSave}
          loading={saving}
          disabled={!draft.editedDraft}
        >
          Save Snapshot
        </Button>
      </div>

      {history.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl text-slate-400">
          <GitCommit className="w-6 h-6 mx-auto mb-2 opacity-40" />
          <p className="text-xs">No snapshots yet.</p>
          <p className="text-xs mt-1">Click "Save Snapshot" to capture the current version of your post.</p>
        </div>
      )}

      {history.map((snapshot) => (
        <VersionCard
          key={snapshot.id}
          snapshot={snapshot}
          current={draft}
          draftId={draft.id}
          onRestore={onUpdate}
        />
      ))}
    </div>
  );
}
