'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import {
  ArrowLeft,
  Save,
  FileText,
  FileType,
  ImageIcon,
  StickyNote,
  CheckCircle,
  Copy,
  Check,
  Eye,
  MessageSquare,
  GitBranch,
  Shield,
  AlertTriangle,
  BarChart2,
  Plus,
  Edit2,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Card, CardTitle } from '@/components/ui/Card';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { PlatformBadge } from '@/components/dashboard/PlatformBadge';
import { PostEditor } from '@/components/editor/PostEditor';
import { ImageUploader } from '@/components/editor/ImageUploader';
import { LinkedInPreview } from '@/components/editor/LinkedInPreview';
import { ReviewPanel } from '@/components/review/ReviewPanel';
import { CommentThread } from '@/components/review/CommentThread';
import { VersionHistory } from '@/components/review/VersionHistory';
import { MetricsModal } from '@/components/performance/MetricsModal';
import { PerformanceBadge } from '@/components/performance/PerformanceBadge';
import { ContentDraft, PostDraft } from '@/types';
import { getDraftById, saveDraft, reopenDraft, getPerformanceByDraftId, getPerformanceStatus } from '@/lib/storage';
import { getSignalById } from '@/lib/trendStore';
import { downloadAsTxt, downloadAsDocx, getActiveDraft, copyToClipboard } from '@/lib/export';

type EditorTab = 'editor' | 'preview' | 'images' | 'notes' | 'review' | 'history' | 'performance';

export default function EditorPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [draft, setDraft] = useState<ContentDraft | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<EditorTab>('editor');
  const [copied, setCopied] = useState(false);
  const [showMetricsModal, setShowMetricsModal] = useState(false);

  const reload = useCallback(() => {
    const d = getDraftById(params.id);
    if (d) setDraft({ ...d });
  }, [params.id]);

  useEffect(() => {
    const d = getDraftById(params.id);
    if (!d) { router.push('/'); return; }
    setDraft(d);
  }, [params.id, router]);

  if (!draft) return null;

  const activePost = getActiveDraft(draft);
  const isPublished = draft.status === 'Published';
  const isReadOnly = isPublished;
  const openComments = (draft.reviewerComments ?? []).filter((c) => !c.resolved).length;

  const update = (changes: Partial<ContentDraft>) => {
    setDraft((prev) => (prev ? { ...prev, ...changes } : prev));
  };

  const handleSave = () => {
    if (!draft) return;
    setSaving(true);
    saveDraft(draft);
    setSavedAt(new Date().toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit' }));
    setTimeout(() => setSaving(false), 400);
  };

  const handlePostChange = (post: PostDraft) => {
    if (isReadOnly) return;
    update({ editedDraft: post });
  };

  const handleCopyCaption = async () => {
    if (!activePost) return;
    const text = `${activePost.hook}\n\n${activePost.caption}\n\n${activePost.cta}\n\n${activePost.hashtags.join(' ')}`;
    await copyToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const existingMetrics = isPublished ? getPerformanceByDraftId(draft.id) : null;
  const perfStatus = getPerformanceStatus(existingMetrics);

  const tabs: { key: EditorTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { key: 'editor', label: 'Edit', icon: FileText },
    { key: 'preview', label: 'Preview', icon: Eye },
    { key: 'images', label: 'Images', icon: ImageIcon },
    { key: 'notes', label: 'Notes', icon: StickyNote },
    { key: 'review', label: 'Review', icon: Shield, badge: openComments || undefined },
    { key: 'history', label: 'History', icon: GitBranch, badge: draft.versionHistory?.length || undefined },
    ...(isPublished ? [{ key: 'performance' as const, label: 'Performance', icon: BarChart2 }] : []),
  ];

  return (
    <div className="space-y-4">
      {/* Published read-only banner */}
      {isPublished && (
        <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <p className="text-sm text-emerald-800 flex-1">
            This post is marked as <strong>Published</strong> and is read-only.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="text-slate-600 border-slate-300"
            onClick={() => { reopenDraft(draft.id); reload(); }}
          >
            Reopen as Draft
          </Button>
        </div>
      )}

      {/* Changes Requested banner */}
      {draft.status === 'Changes Requested' && (
        <div className="flex items-start gap-3 px-4 py-3 bg-rose-50 border border-rose-200 rounded-xl">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-sm text-rose-800">
            <strong>Changes requested.</strong> Address the reviewer comments below, then resubmit for review.
          </div>
        </div>
      )}

      {/* Top bar */}
      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Dashboard
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-semibold text-slate-900 truncate">{draft.topic}</h2>
          <div className="flex items-center gap-2 mt-0.5">
            <PlatformBadge platform={draft.platform} />
            <StatusBadge status={draft.status} />
            {draft.assignedReviewer && (
              <span className="text-xs text-slate-400">Reviewer: {draft.assignedReviewer}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {savedAt && <span className="text-xs text-slate-400">Saved {savedAt}</span>}
          <Button
            variant="outline"
            size="sm"
            icon={copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            onClick={handleCopyCaption}
          >
            {copied ? 'Copied!' : 'Copy'}
          </Button>
          {!isReadOnly && (
            <Button
              variant="primary"
              size="sm"
              icon={<Save className="w-3.5 h-3.5" />}
              loading={saving}
              onClick={handleSave}
            >
              Save
            </Button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_300px] gap-5 items-start">
        {/* Left: Editor */}
        <div className="space-y-4">
          {/* Tab nav */}
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto">
            {tabs.map(({ key, label, icon: Icon, badge }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex-shrink-0 flex items-center justify-center gap-1.5 py-2 px-3 text-sm font-medium rounded-lg transition-colors relative ${
                  tab === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
                {badge !== undefined && badge > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {badge > 9 ? '9+' : badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Editor tab */}
          {tab === 'editor' && (
            <Card>
              {activePost ? (
                <PostEditor draft={draft} onChange={handlePostChange} disabled={isReadOnly} />
              ) : (
                <div className="text-center py-10 text-slate-400">
                  <p className="text-sm">No draft selected yet.</p>
                  <Button
                    variant="primary"
                    size="sm"
                    className="mt-3"
                    onClick={() => router.push(`/draft?id=${draft.id}`)}
                  >
                    Generate Drafts
                  </Button>
                </div>
              )}
            </Card>
          )}

          {/* Preview tab */}
          {tab === 'preview' && (
            <div>
              {activePost ? (
                <LinkedInPreview post={activePost} attachedImages={draft.attachedImages} />
              ) : (
                <Card>
                  <div className="text-center py-10 text-slate-400">
                    <Eye className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No draft to preview yet.</p>
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* Images tab */}
          {tab === 'images' && (
            <Card>
              <CardTitle className="mb-4">Attached Images</CardTitle>
              <ImageUploader
                images={draft.attachedImages || []}
                onChange={(images) => update({ attachedImages: images })}
              />
            </Card>
          )}

          {/* Notes tab */}
          {tab === 'notes' && (
            <Card>
              <CardTitle className="mb-4">Internal Notes</CardTitle>
              <Textarea
                placeholder="Add any internal notes, feedback, or context here..."
                value={draft.notes || ''}
                onChange={(e) => update({ notes: e.target.value })}
                rows={8}
                disabled={isReadOnly}
              />
              <p className="text-xs text-slate-400 mt-2">Notes are for internal use only and won't be published.</p>
            </Card>
          )}

          {/* Review tab */}
          {tab === 'review' && (
            <div className="space-y-4">
              <Card>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5" />
                  Review Actions
                </p>
                <ReviewPanel draft={draft} onUpdate={reload} />
              </Card>
              <Card>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Comments
                  {openComments > 0 && (
                    <span className="ml-auto text-xs bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded-full font-semibold">
                      {openComments} open
                    </span>
                  )}
                </p>
                <CommentThread draft={draft} onUpdate={reload} />
              </Card>
            </div>
          )}

          {/* History tab */}
          {tab === 'history' && (
            <Card>
              <VersionHistory draft={draft} onUpdate={reload} />
            </Card>
          )}

          {/* Performance tab */}
          {tab === 'performance' && (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-slate-500" />
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Performance Metrics</p>
                </div>
                <PerformanceBadge status={perfStatus} />
              </div>

              {existingMetrics ? (
                <div className="space-y-4">
                  {/* Calculated rates */}
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <p className={`text-2xl font-bold ${existingMetrics.engagementRate >= 5 ? 'text-green-600' : existingMetrics.engagementRate >= 2 ? 'text-amber-600' : 'text-rose-600'}`}>
                        {existingMetrics.engagementRate.toFixed(1)}%
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">Eng. Rate</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <p className="text-2xl font-bold text-slate-700">{existingMetrics.clickThroughRate.toFixed(2)}%</p>
                      <p className="text-xs text-slate-500 mt-0.5">CTR</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <p className="text-2xl font-bold text-slate-700">{existingMetrics.leadConversionRate.toFixed(1)}%</p>
                      <p className="text-xs text-slate-500 mt-0.5">Lead Conv.</p>
                    </div>
                  </div>

                  {/* Raw numbers */}
                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    {[
                      { label: 'Impressions', value: existingMetrics.impressions.toLocaleString() },
                      { label: 'Likes', value: existingMetrics.likes },
                      { label: 'Comments', value: existingMetrics.comments },
                      { label: 'Shares', value: existingMetrics.shares },
                      { label: 'Saves', value: existingMetrics.saves },
                      { label: 'Link Clicks', value: existingMetrics.linkClicks },
                      { label: 'Enquiries', value: existingMetrics.enquiries },
                      { label: 'Leads', value: existingMetrics.leads },
                    ].map(({ label, value }) => (
                      <div key={label} className="bg-slate-50 rounded-lg px-2 py-2">
                        <p className="font-semibold text-slate-700">{value}</p>
                        <p className="text-slate-400 mt-0.5">{label}</p>
                      </div>
                    ))}
                  </div>

                  {existingMetrics.notes && (
                    <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                      <p className="text-xs text-amber-800">{existingMetrics.notes}</p>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    icon={<Edit2 className="w-3.5 h-3.5" />}
                    onClick={() => setShowMetricsModal(true)}
                    className="w-full"
                  >
                    Edit Metrics
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                  <TrendingUp className="w-10 h-10 mb-3 opacity-30" />
                  <p className="text-sm font-medium text-slate-500">No metrics logged yet</p>
                  <p className="text-xs mt-1 text-slate-400">Add impressions, engagement, and lead data.</p>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<Plus className="w-3.5 h-3.5" />}
                    onClick={() => setShowMetricsModal(true)}
                    className="mt-4"
                  >
                    Add Metrics
                  </Button>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Right: Sidebar */}
        <div className="space-y-4">
          {/* Post Details */}
          <Card>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Post Details</p>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">Status</label>
                <StatusBadge status={draft.status} />
              </div>
              <Input
                label="Campaign"
                value={draft.campaign}
                onChange={(e) => update({ campaign: e.target.value })}
                placeholder="Campaign name"
                disabled={isReadOnly}
              />
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1.5">
                  Scheduled Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={draft.scheduledAt ? new Date(draft.scheduledAt).toISOString().slice(0, 16) : ''}
                  onChange={(e) =>
                    update({
                      scheduledAt: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                      status: e.target.value ? 'Scheduled' : draft.status,
                    })
                  }
                  disabled={isReadOnly}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-slate-50 disabled:text-slate-400"
                />
              </div>
              <div className="pt-1 space-y-1 text-xs text-slate-400 border-t border-slate-100">
                <p>Platform: <span className="text-slate-600">{draft.platform}</span></p>
                <p>Goal: <span className="text-slate-600">{draft.goal}</span></p>
                <p>Tone: <span className="text-slate-600">{draft.tone}</span></p>
                <p>Audience: <span className="text-slate-600">{draft.audience}</span></p>
                <p>Created: <span className="text-slate-600">{format(new Date(draft.createdAt), 'dd MMM yyyy')}</span></p>
                {draft.assignedReviewer && (
                  <p>Reviewer: <span className="text-slate-600">{draft.assignedReviewer}</span></p>
                )}
              </div>
            </div>
          </Card>

          {/* Open comments summary */}
          {openComments > 0 && (
            <Card className="border-rose-100 bg-rose-50">
              <button
                className="flex items-center gap-2 w-full text-left"
                onClick={() => setTab('review')}
              >
                <MessageSquare className="w-4 h-4 text-rose-600 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-rose-800">
                    {openComments} open comment{openComments !== 1 ? 's' : ''}
                  </p>
                  <p className="text-xs text-rose-600">Click to view in Review tab</p>
                </div>
              </button>
            </Card>
          )}

          {/* Market Context */}
          {draft.marketSignalId && (() => {
            const signal = getSignalById(draft.marketSignalId);
            return (
              <Card className="bg-emerald-50 border-emerald-200">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">Market Context</p>
                </div>
                {signal && (
                  <p className="text-xs font-semibold text-emerald-800 mb-1">{signal.title}</p>
                )}
                {draft.whyNow && (
                  <p className="text-xs text-emerald-700 leading-relaxed">{draft.whyNow}</p>
                )}
                {draft.trendSourceName && (
                  <p className="text-xs text-emerald-600 mt-1.5">Source: {draft.trendSourceName}</p>
                )}
              </Card>
            );
          })()}

          {/* Export */}
          <Card>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Export</p>
            <div className="space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                icon={<FileText className="w-3.5 h-3.5" />}
                onClick={() => downloadAsTxt(draft)}
              >
                Download as TXT
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                icon={<FileType className="w-3.5 h-3.5" />}
                onClick={() => downloadAsDocx(draft)}
              >
                Download as DOCX
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Metrics modal */}
      {showMetricsModal && isPublished && (
        <MetricsModal
          draft={draft}
          onClose={() => setShowMetricsModal(false)}
          onSave={() => { setShowMetricsModal(false); reload(); }}
        />
      )}
    </div>
  );
}
