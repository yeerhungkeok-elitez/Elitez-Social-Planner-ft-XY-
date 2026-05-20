'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import {
  Library,
  Search,
  Copy,
  RefreshCw,
  Filter,
  Tag,
} from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { PlatformBadge } from '@/components/dashboard/PlatformBadge';
import { ContentDraft, Platform, PerformanceStatus } from '@/types';
import { getAllDrafts, saveDraft, duplicateDraftAsRemix, getPerformanceByDraftId, getPerformanceStatus } from '@/lib/storage';
import { getCampaignTemplates } from '@/lib/campaignTemplates';
import { copyToClipboard, getActiveDraft } from '@/lib/export';
import { PerformanceBadge } from '@/components/performance/PerformanceBadge';

const PILLARS = ['HR Insights', 'Employer Solutions', 'Jobseeker Support', 'Regional Market', 'Company Culture'];
const PLATFORMS: Platform[] = ['LinkedIn', 'Facebook', 'Instagram', 'Xiaohongshu'];

function LibraryCard({ draft, onReuse, perfStatus }: { draft: ContentDraft; onReuse: (d: ContentDraft) => void; perfStatus: PerformanceStatus }) {
  const router = useRouter();
  const post = getActiveDraft(draft);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!post) return;
    await copyToClipboard(`${post.hook}\n\n${post.caption}\n\n${post.cta}\n\n${post.hashtags.join(' ')}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!post) return null;

  return (
    <Card hover className="flex flex-col gap-3">
      {/* Meta row */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="flex-1 min-w-0">
          <p
            className="text-sm font-semibold text-slate-900 hover:text-indigo-700 cursor-pointer truncate"
            onClick={() => router.push(`/editor/${draft.id}`)}
          >
            {draft.topic}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            <PlatformBadge platform={draft.platform} />
            <StatusBadge status={draft.status} />
            {draft.status === 'Published' && <PerformanceBadge status={perfStatus} />}
            {draft.campaignName && (
              <span className="flex items-center gap-0.5 text-xs text-indigo-600 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded-full">
                <Tag className="w-2.5 h-2.5" />
                {draft.campaignName}
              </span>
            )}
          </div>
        </div>
        <p className="text-xs text-slate-400 shrink-0">
          {format(new Date(draft.createdAt), 'dd MMM yyyy')}
        </p>
      </div>

      {/* Hook */}
      <div className="bg-slate-50 rounded-lg px-3 py-2.5 border border-slate-100">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Hook</p>
        <p className="text-sm text-slate-700 leading-relaxed line-clamp-3">{post.hook}</p>
      </div>

      {/* CTA */}
      {post.cta && (
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">CTA</p>
          <p className="text-xs text-slate-600 line-clamp-2">{post.cta}</p>
        </div>
      )}

      {/* Hashtags */}
      {post.hashtags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {post.hashtags.slice(0, 6).map((tag) => (
            <span key={tag} className="text-xs bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded-full">
              {tag}
            </span>
          ))}
          {post.hashtags.length > 6 && (
            <span className="text-xs text-slate-400">+{post.hashtags.length - 6}</span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1 border-t border-slate-100">
        <Button
          variant="primary"
          size="sm"
          icon={<RefreshCw className="w-3 h-3" />}
          onClick={() => onReuse(draft)}
          className="flex-1"
        >
          Reuse
        </Button>
        <Button
          variant="outline"
          size="sm"
          icon={copied ? undefined : <Copy className="w-3 h-3" />}
          onClick={handleCopy}
        >
          {copied ? 'Copied!' : 'Copy'}
        </Button>
      </div>
    </Card>
  );
}

export default function LibraryPage() {
  const router = useRouter();
  const [drafts, setDrafts] = useState<ContentDraft[]>([]);
  const [search, setSearch] = useState('');
  const [filterPlatform, setFilterPlatform] = useState('');
  const [filterCampaign, setFilterCampaign] = useState('');
  const [filterPillar, setFilterPillar] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPerformance, setFilterPerformance] = useState<PerformanceStatus | ''>('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'az'>('newest');
  const [remixedId, setRemixedId] = useState<string | null>(null);
  const campaigns = getCampaignTemplates();

  const load = () => {
    const all = getAllDrafts().filter(
      (d) => (d.status === 'Approved' || d.status === 'Published') && getActiveDraft(d) !== null
    );
    setDrafts(all);
  };

  useEffect(() => { load(); }, []);

  const handleReuse = (draft: ContentDraft) => {
    const remix = duplicateDraftAsRemix(draft);
    saveDraft(remix);
    setRemixedId(remix.id);
    setTimeout(() => {
      router.push(`/editor/${remix.id}`);
    }, 800);
  };

  const uniqueCampaigns = Array.from(
    new Set(drafts.map((d) => d.campaignName).filter(Boolean) as string[])
  );

  const filtered = drafts
    .filter((d) => {
      const post = getActiveDraft(d);
      const text = [d.topic, post?.hook, post?.caption, post?.cta, d.audience].join(' ').toLowerCase();
      const matchSearch = !search || text.includes(search.toLowerCase());
      const matchPlatform = !filterPlatform || d.platform === filterPlatform;
      const matchCampaign = !filterCampaign || d.campaignName === filterCampaign;
      const matchPillar = !filterPillar || d.selectedAngle?.contentPillar === filterPillar;
      const matchStatus = !filterStatus || d.status === filterStatus;
      const matchPerf = !filterPerformance || getPerformanceStatus(getPerformanceByDraftId(d.id)) === filterPerformance;
      return matchSearch && matchPlatform && matchCampaign && matchPillar && matchStatus && matchPerf;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return a.topic.localeCompare(b.topic);
    });

  const hasFilters = search || filterPlatform || filterCampaign || filterPillar || filterStatus || filterPerformance;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Content Library</h1>
        <p className="text-sm text-slate-500 mt-1">
          Browse approved and published posts. Reuse any post as a new draft.
        </p>
      </div>

      {/* Remix success */}
      {remixedId && (
        <div className="flex items-center gap-2 px-4 py-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800">
          <RefreshCw className="w-4 h-4 shrink-0" />
          Remix created — opening editor…
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-slate-800">{drafts.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Total in Library</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-green-700">{drafts.filter((d) => d.status === 'Approved').length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Approved</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-emerald-700">{drafts.filter((d) => d.status === 'Published').length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Published</p>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              placeholder="Search by topic, hook, CTA, or audience..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={<Search className="w-4 h-4" />}
            />
          </div>
          <Select
            options={[{ value: 'newest', label: 'Newest first' }, { value: 'oldest', label: 'Oldest first' }, { value: 'az', label: 'A–Z' }]}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-36"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select
            options={[{ value: '', label: 'All Platforms' }, ...PLATFORMS.map((p) => ({ value: p, label: p }))]}
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value)}
            className="w-36"
          />
          <Select
            options={[{ value: '', label: 'All Campaigns' }, ...uniqueCampaigns.map((c) => ({ value: c, label: c }))]}
            value={filterCampaign}
            onChange={(e) => setFilterCampaign(e.target.value)}
            className="w-48"
          />
          <Select
            options={[{ value: '', label: 'All Pillars' }, ...PILLARS.map((p) => ({ value: p, label: p }))]}
            value={filterPillar}
            onChange={(e) => setFilterPillar(e.target.value)}
            className="w-44"
          />
          <Select
            options={[{ value: '', label: 'All Statuses' }, { value: 'Approved', label: 'Approved' }, { value: 'Published', label: 'Published' }]}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-36"
          />
          <Select
            options={[
              { value: '', label: 'All Performance' },
              { value: 'No Metrics', label: 'No Metrics' },
              { value: 'Low', label: 'Low' },
              { value: 'Average', label: 'Average' },
              { value: 'Strong', label: 'Strong' },
            ]}
            value={filterPerformance}
            onChange={(e) => setFilterPerformance(e.target.value as PerformanceStatus | '')}
            className="w-40"
          />
          {hasFilters && (
            <button
              onClick={() => { setSearch(''); setFilterPlatform(''); setFilterCampaign(''); setFilterPillar(''); setFilterStatus(''); setFilterPerformance(''); }}
              className="text-xs text-indigo-600 hover:underline px-2"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
          <Library className="w-10 h-10 mb-3 opacity-40" />
          <p className="text-sm font-medium text-slate-500">
            {hasFilters ? 'No posts match your filters.' : 'No approved or published posts yet.'}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {hasFilters ? 'Try clearing some filters.' : 'Approve a draft to see it here.'}
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              {filtered.length} post{filtered.length !== 1 ? 's' : ''} {hasFilters ? 'matching filters' : 'in library'}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((draft) => (
              <LibraryCard
                key={draft.id}
                draft={draft}
                onReuse={handleReuse}
                perfStatus={getPerformanceStatus(getPerformanceByDraftId(draft.id))}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
