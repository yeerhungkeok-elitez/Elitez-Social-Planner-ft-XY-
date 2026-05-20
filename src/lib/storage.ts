import {
  ContentDraft,
  ContentStatus,
  BrandBrainOverrides,
  DEFAULT_BRAND_BRAIN_OVERRIDES,
  WorkspaceSettings,
  DEFAULT_WORKSPACE_SETTINGS,
  ReviewerComment,
  ApprovalHistoryEntry,
  VersionSnapshot,
  CommentSection,
  Platform,
  PerformanceMetrics,
  PerformanceStatus,
  CampaignPerformanceSummary,
  PlatformPerformanceSummary,
  ContentLearningInsight,
} from '@/types';

const STORAGE_KEY = 'elitez_content_drafts';
const BRAND_BRAIN_KEY = 'elitez_brand_brain_overrides';
const WORKSPACE_KEY = 'elitez_workspace_settings';
const PERFORMANCE_KEY = 'elitez_performance_metrics';

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ─── Drafts ────────────────────────────────────────────────────────────────

export function getAllDrafts(): ContentDraft[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function getDraftById(id: string): ContentDraft | null {
  const drafts = getAllDrafts();
  return drafts.find((d) => d.id === id) || null;
}

export function saveDraft(draft: ContentDraft): void {
  const drafts = getAllDrafts();
  const index = drafts.findIndex((d) => d.id === draft.id);
  const updated = { ...draft, updatedAt: new Date().toISOString() };
  if (index >= 0) {
    drafts[index] = updated;
  } else {
    drafts.push(updated);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
}

export function deleteDraft(id: string): void {
  const drafts = getAllDrafts().filter((d) => d.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
}

export function updateDraftStatus(id: string, status: ContentStatus): void {
  const draft = getDraftById(id);
  if (draft) saveDraft({ ...draft, status });
}

export function createBlankDraft(
  overrides: Partial<ContentDraft> = {}
): ContentDraft {
  return {
    id: generateId(),
    topic: '',
    platform: 'LinkedIn',
    audience: '',
    goal: 'Awareness',
    tone: 'Professional',
    status: 'Idea',
    campaign: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

// ─── Workspace Settings ─────────────────────────────────────────────────────

export function getWorkspaceSettings(): WorkspaceSettings {
  if (typeof window === 'undefined') return DEFAULT_WORKSPACE_SETTINGS;
  try {
    const data = localStorage.getItem(WORKSPACE_KEY);
    return data ? { ...DEFAULT_WORKSPACE_SETTINGS, ...JSON.parse(data) } : DEFAULT_WORKSPACE_SETTINGS;
  } catch {
    return DEFAULT_WORKSPACE_SETTINGS;
  }
}

export function saveWorkspaceSettings(settings: WorkspaceSettings): void {
  localStorage.setItem(WORKSPACE_KEY, JSON.stringify(settings));
}

// ─── Review Workflow Actions ─────────────────────────────────────────────────

function appendHistory(draft: ContentDraft, entry: ApprovalHistoryEntry): ContentDraft {
  return { ...draft, approvalHistory: [...(draft.approvalHistory ?? []), entry] };
}

export function submitForReview(id: string, note?: string): void {
  const draft = getDraftById(id);
  if (!draft) return;
  const { creatorName } = getWorkspaceSettings();
  saveDraft(appendHistory({ ...draft, status: 'In Review' }, {
    id: generateId(),
    action: 'submitted_for_review',
    actor: creatorName,
    note,
    createdAt: new Date().toISOString(),
  }));
}

export function approvePost(id: string, note?: string): void {
  const draft = getDraftById(id);
  if (!draft) return;
  const { reviewerName } = getWorkspaceSettings();
  const now = new Date().toISOString();
  saveDraft(appendHistory({ ...draft, status: 'Approved', approvedAt: now, lastReviewedAt: now }, {
    id: generateId(),
    action: 'approved',
    actor: reviewerName,
    note,
    createdAt: now,
  }));
}

export function requestChanges(id: string, note?: string): void {
  const draft = getDraftById(id);
  if (!draft) return;
  const { reviewerName } = getWorkspaceSettings();
  const now = new Date().toISOString();
  saveDraft(appendHistory({ ...draft, status: 'Changes Requested', lastReviewedAt: now }, {
    id: generateId(),
    action: 'changes_requested',
    actor: reviewerName,
    note,
    createdAt: now,
  }));
}

export function markPublished(id: string): void {
  const draft = getDraftById(id);
  if (!draft) return;
  const { creatorName } = getWorkspaceSettings();
  const now = new Date().toISOString();
  saveDraft(appendHistory({ ...draft, status: 'Published', publishedAt: now }, {
    id: generateId(),
    action: 'marked_published',
    actor: creatorName,
    createdAt: now,
  }));
}

export function reopenDraft(id: string): void {
  const draft = getDraftById(id);
  if (!draft) return;
  saveDraft({ ...draft, status: 'Draft' });
}

// ─── Comments ───────────────────────────────────────────────────────────────

export function addComment(
  draftId: string,
  payload: { author: string; comment: string; section: CommentSection }
): void {
  const draft = getDraftById(draftId);
  if (!draft) return;
  const entry: ReviewerComment = {
    ...payload,
    id: generateId(),
    createdAt: new Date().toISOString(),
    resolved: false,
  };
  saveDraft({ ...draft, reviewerComments: [...(draft.reviewerComments ?? []), entry] });
}

export function toggleCommentResolved(draftId: string, commentId: string): void {
  const draft = getDraftById(draftId);
  if (!draft) return;
  saveDraft({
    ...draft,
    reviewerComments: (draft.reviewerComments ?? []).map((c) =>
      c.id === commentId ? { ...c, resolved: !c.resolved } : c
    ),
  });
}

export function deleteComment(draftId: string, commentId: string): void {
  const draft = getDraftById(draftId);
  if (!draft) return;
  saveDraft({
    ...draft,
    reviewerComments: (draft.reviewerComments ?? []).filter((c) => c.id !== commentId),
  });
}

// ─── Version History ─────────────────────────────────────────────────────────

export function saveVersion(draftId: string, title: string, createdBy: string): boolean {
  const draft = getDraftById(draftId);
  if (!draft?.editedDraft) return false;
  const { editedDraft: ed } = draft;
  const snapshot: VersionSnapshot = {
    id: generateId(),
    snapshotTitle: title,
    hook: ed.hook,
    caption: ed.caption,
    cta: ed.cta,
    hashtags: ed.hashtags,
    visualDirection: ed.visualDirection,
    createdAt: new Date().toISOString(),
    createdBy,
  };
  saveDraft({ ...draft, versionHistory: [...(draft.versionHistory ?? []), snapshot] });
  return true;
}

export function restoreVersion(draftId: string, snapshotId: string): boolean {
  const draft = getDraftById(draftId);
  if (!draft) return false;
  const snapshot = draft.versionHistory?.find((v) => v.id === snapshotId);
  if (!snapshot) return false;
  saveDraft({
    ...draft,
    editedDraft: {
      hook: snapshot.hook,
      caption: snapshot.caption,
      cta: snapshot.cta,
      hashtags: snapshot.hashtags,
      visualDirection: snapshot.visualDirection,
    },
  });
  return true;
}

// ─── Brand Brain Overrides ──────────────────────────────────────────────────

export function getBrandBrainOverrides(): BrandBrainOverrides {
  if (typeof window === 'undefined') return DEFAULT_BRAND_BRAIN_OVERRIDES;
  try {
    const data = localStorage.getItem(BRAND_BRAIN_KEY);
    return data ? JSON.parse(data) : DEFAULT_BRAND_BRAIN_OVERRIDES;
  } catch {
    return DEFAULT_BRAND_BRAIN_OVERRIDES;
  }
}

export function saveBrandBrainOverrides(overrides: BrandBrainOverrides): void {
  const updated = { ...overrides, lastUpdated: new Date().toISOString() };
  localStorage.setItem(BRAND_BRAIN_KEY, JSON.stringify(updated));
}

export function resetBrandBrainOverrides(): void {
  localStorage.setItem(BRAND_BRAIN_KEY, JSON.stringify(DEFAULT_BRAND_BRAIN_OVERRIDES));
}

// ─── Data Safety ────────────────────────────────────────────────────────────

export interface ExportData {
  version: string;
  exportedAt: string;
  drafts: ContentDraft[];
  brandBrainOverrides: BrandBrainOverrides;
}

export function exportAllDataAsJson(): void {
  const payload: ExportData = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    drafts: getAllDrafts(),
    brandBrainOverrides: getBrandBrainOverrides(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `elitez-studio-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importAllDataFromJson(json: string): { success: boolean; message: string; count: number } {
  try {
    const payload = JSON.parse(json) as ExportData;
    if (!payload.drafts || !Array.isArray(payload.drafts)) {
      return { success: false, message: 'Invalid file format — missing drafts array.', count: 0 };
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload.drafts));
    if (payload.brandBrainOverrides) {
      localStorage.setItem(BRAND_BRAIN_KEY, JSON.stringify(payload.brandBrainOverrides));
    }
    return {
      success: true,
      message: `Imported ${payload.drafts.length} drafts successfully.`,
      count: payload.drafts.length,
    };
  } catch {
    return { success: false, message: 'Failed to parse file. Ensure it is a valid Elitez backup JSON.', count: 0 };
  }
}

export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(BRAND_BRAIN_KEY);
}

// ─── Campaign Helpers ────────────────────────────────────────────────────────

export function getDraftsByCampaign(campaignId: string): ContentDraft[] {
  return getAllDrafts().filter((d) => d.campaignId === campaignId);
}

export interface CampaignSummaryItem {
  campaignId: string;
  campaignName: string;
  total: number;
  byStatus: Partial<Record<ContentStatus, number>>;
  gaps: string[];
}

export function getCampaignSummary(): CampaignSummaryItem[] {
  const { getCampaignTemplates } = require('@/lib/campaignTemplates') as { getCampaignTemplates: () => import('@/types').CampaignTemplate[] };
  const templates = getCampaignTemplates();
  const drafts = getAllDrafts();
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  return templates.map((template) => {
    const campaignDrafts = drafts.filter((d) => d.campaignId === template.id);
    const byStatus: Partial<Record<ContentStatus, number>> = {};
    for (const d of campaignDrafts) {
      byStatus[d.status] = (byStatus[d.status] ?? 0) + 1;
    }

    const gaps: string[] = [];
    if (campaignDrafts.length === 0) {
      gaps.push(`No content created for this campaign yet`);
    } else {
      if (!byStatus['Approved'] && !byStatus['Scheduled'] && !byStatus['Published']) {
        gaps.push(`No approved posts — ${byStatus['Draft'] ?? 0} in draft, ${byStatus['In Review'] ?? 0} in review`);
      }
      const scheduledThisMonth = campaignDrafts.filter((d) => {
        if (!d.scheduledAt) return false;
        const date = new Date(d.scheduledAt);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
      });
      if (scheduledThisMonth.length === 0 && (byStatus['Approved'] ?? 0) > 0) {
        gaps.push(`${byStatus['Approved']} approved post${(byStatus['Approved'] ?? 0) !== 1 ? 's' : ''} — none scheduled this month`);
      }
      if ((byStatus['Changes Requested'] ?? 0) > 0) {
        gaps.push(`${byStatus['Changes Requested']} post${(byStatus['Changes Requested'] ?? 0) !== 1 ? 's' : ''} awaiting revision`);
      }
    }

    return {
      campaignId: template.id,
      campaignName: template.name,
      total: campaignDrafts.length,
      byStatus,
      gaps,
    };
  });
}

// ─── Performance Metrics ─────────────────────────────────────────────────────

function getPostHook(draft: ContentDraft): string {
  if (draft.editedDraft?.hook) return draft.editedDraft.hook;
  if (draft.versions && draft.selectedVersion && draft.versions[draft.selectedVersion]) {
    return draft.versions[draft.selectedVersion].hook;
  }
  if (draft.versions?.professional) return draft.versions.professional.hook;
  return '';
}

export function getPerformanceMetrics(): PerformanceMetrics[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(PERFORMANCE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function getPerformanceByDraftId(draftId: string): PerformanceMetrics | null {
  return getPerformanceMetrics().find((m) => m.draftId === draftId) ?? null;
}

export function savePerformanceMetrics(metrics: PerformanceMetrics): void {
  const all = getPerformanceMetrics().filter((m) => m.id !== metrics.id);
  all.push({ ...metrics, updatedAt: new Date().toISOString() });
  localStorage.setItem(PERFORMANCE_KEY, JSON.stringify(all));
  const draft = getDraftById(metrics.draftId);
  if (draft && draft.performanceId !== metrics.id) {
    saveDraft({ ...draft, performanceId: metrics.id });
  }
}

export function updatePerformanceMetrics(metrics: PerformanceMetrics): void {
  savePerformanceMetrics(metrics);
}

export function deletePerformanceMetrics(id: string): void {
  const all = getPerformanceMetrics().filter((m) => m.id !== id);
  localStorage.setItem(PERFORMANCE_KEY, JSON.stringify(all));
}

export function getPerformanceStatus(metrics: PerformanceMetrics | null): PerformanceStatus {
  if (!metrics) return 'No Metrics';
  if (metrics.engagementRate >= 5) return 'Strong';
  if (metrics.engagementRate >= 2) return 'Average';
  return 'Low';
}

export function getCampaignPerformanceSummary(): CampaignPerformanceSummary[] {
  const published = getAllDrafts().filter((d) => d.status === 'Published' && d.campaignId && d.campaignName);
  const allMetrics = getPerformanceMetrics();

  const campaignMap = new Map<string, { drafts: ContentDraft[]; metricsItems: PerformanceMetrics[] }>();
  for (const d of published) {
    if (!d.campaignId || !d.campaignName) continue;
    if (!campaignMap.has(d.campaignId)) campaignMap.set(d.campaignId, { drafts: [], metricsItems: [] });
    const item = campaignMap.get(d.campaignId)!;
    item.drafts.push(d);
    const m = allMetrics.find((m) => m.draftId === d.id);
    if (m) item.metricsItems.push(m);
  }

  const results: CampaignPerformanceSummary[] = [];
  for (const [campaignId, { drafts, metricsItems }] of Array.from(campaignMap.entries())) {
    const campaignName = drafts[0].campaignName!;
    const avgEngagementRate = metricsItems.length > 0
      ? metricsItems.reduce((s, m) => s + m.engagementRate, 0) / metricsItems.length : 0;
    const totalLinkClicks = metricsItems.reduce((s, m) => s + m.linkClicks, 0);
    const totalLeads = metricsItems.reduce((s, m) => s + m.leads, 0);

    const bestMetrics = [...metricsItems].sort((a, b) => b.engagementRate - a.engagementRate)[0];
    const bestDraft = bestMetrics ? drafts.find((d) => d.id === bestMetrics.draftId) : undefined;
    const bestPostHook = bestDraft ? getPostHook(bestDraft).slice(0, 120) : '';

    let recommendation: string;
    if (metricsItems.length === 0) {
      recommendation = `No performance data yet for ${campaignName}. Add metrics after publishing.`;
    } else if (avgEngagementRate >= 5 && totalLeads > 0) {
      recommendation = `Strong performer. Consider increasing posting frequency for ${campaignName}.`;
    } else if (avgEngagementRate >= 5 && totalLeads === 0) {
      recommendation = `${campaignName} has strong engagement but no leads yet. Add more direct CTAs.`;
    } else if (totalLinkClicks > 0 && totalLeads === 0) {
      recommendation = `${campaignName} drives clicks but no leads. Review CTA and landing page alignment.`;
    } else if (avgEngagementRate >= 2) {
      recommendation = `${campaignName} is performing averagely. Try stronger hooks or different formats.`;
    } else {
      recommendation = `${campaignName} has below-average engagement. Try different hook formats or post timing.`;
    }

    results.push({ campaignId, campaignName, publishedCount: drafts.length, postsWithMetrics: metricsItems.length, avgEngagementRate, totalLinkClicks, totalLeads, bestPostHook, recommendation });
  }

  return results.sort((a, b) => b.avgEngagementRate - a.avgEngagementRate);
}

export function getPlatformPerformanceSummary(): PlatformPerformanceSummary[] {
  const published = getAllDrafts().filter((d) => d.status === 'Published');
  const allMetrics = getPerformanceMetrics();
  const platforms: Platform[] = ['LinkedIn', 'Facebook', 'Instagram', 'Xiaohongshu'];

  return platforms
    .map((platform) => {
      const platformDrafts = published.filter((d) => d.platform === platform);
      if (platformDrafts.length === 0) return null;
      const metricsItems = platformDrafts
        .map((d) => allMetrics.find((m) => m.draftId === d.id))
        .filter(Boolean) as PerformanceMetrics[];
      const avgEngagementRate = metricsItems.length > 0
        ? metricsItems.reduce((s, m) => s + m.engagementRate, 0) / metricsItems.length : 0;
      const totalClicks = metricsItems.reduce((s, m) => s + m.linkClicks, 0);
      const totalLeads = metricsItems.reduce((s, m) => s + m.leads, 0);
      const campaignCounts: Record<string, number> = {};
      for (const d of platformDrafts) {
        if (d.campaignName) campaignCounts[d.campaignName] = (campaignCounts[d.campaignName] ?? 0) + 1;
      }
      const bestCampaign = Object.entries(campaignCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
      return { platform, publishedCount: platformDrafts.length, postsWithMetrics: metricsItems.length, avgEngagementRate, totalClicks, totalLeads, bestCampaign };
    })
    .filter(Boolean) as PlatformPerformanceSummary[];
}

export function getTopPerformingPosts(limit = 5): { draft: ContentDraft; metrics: PerformanceMetrics }[] {
  return [...getPerformanceMetrics()]
    .sort((a, b) => b.engagementRate - a.engagementRate)
    .slice(0, limit)
    .map((m) => { const draft = getDraftById(m.draftId); return draft ? { draft, metrics: m } : null; })
    .filter(Boolean) as { draft: ContentDraft; metrics: PerformanceMetrics }[];
}

export function getContentLearningInsights(): ContentLearningInsight[] {
  const insights: ContentLearningInsight[] = [];
  const allMetrics = getPerformanceMetrics();
  const published = getAllDrafts().filter((d) => d.status === 'Published');

  if (published.length === 0) {
    return [{ type: 'info', title: 'No published posts yet', description: 'Mark posts as Published and add performance metrics to see insights here.' }];
  }

  const withoutMetrics = published.length - allMetrics.filter((m) => published.some((d) => d.id === m.draftId)).length;
  if (withoutMetrics > 0) {
    insights.push({ type: 'warning', title: `${withoutMetrics} published post${withoutMetrics !== 1 ? 's' : ''} missing metrics`, description: `Add performance data to unlock better content insights.` });
  }

  if (allMetrics.length === 0) {
    insights.push({ type: 'info', title: 'Add metrics to see insights', description: 'Once you log performance data for published posts, content patterns will surface here.' });
    return insights;
  }

  const platformSummaries = getPlatformPerformanceSummary().filter((p) => p.postsWithMetrics > 0);
  if (platformSummaries.length > 1) {
    const best = [...platformSummaries].sort((a, b) => b.avgEngagementRate - a.avgEngagementRate)[0];
    insights.push({ type: 'positive', title: `${best.platform} is your strongest platform`, description: `${best.platform} posts average ${best.avgEngagementRate.toFixed(1)}% engagement — highest across all platforms.` });
  }

  const campaignSummaries = getCampaignPerformanceSummary().filter((c) => c.postsWithMetrics > 0);
  if (campaignSummaries.length > 0) {
    const best = campaignSummaries[0];
    insights.push({ type: 'positive', title: `"${best.campaignName}" leads in engagement`, description: `${best.avgEngagementRate.toFixed(1)}% avg engagement${best.totalLeads > 0 ? ` · ${best.totalLeads} lead${best.totalLeads !== 1 ? 's' : ''} generated` : ''}.` });
  }

  const draftsWithMetrics = allMetrics.map((m) => getDraftById(m.draftId)).filter(Boolean) as ContentDraft[];
  const questionHooks = draftsWithMetrics.filter((d) => getPostHook(d).includes('?'));
  const nonQuestionHooks = draftsWithMetrics.filter((d) => !getPostHook(d).includes('?'));
  if (questionHooks.length >= 1 && nonQuestionHooks.length >= 1) {
    const avgQ = questionHooks.reduce((s, d) => s + (allMetrics.find((m) => m.draftId === d.id)?.engagementRate ?? 0), 0) / questionHooks.length;
    const avgNQ = nonQuestionHooks.reduce((s, d) => s + (allMetrics.find((m) => m.draftId === d.id)?.engagementRate ?? 0), 0) / nonQuestionHooks.length;
    if (avgQ > avgNQ * 1.1) {
      insights.push({ type: 'positive', title: 'Hooks with questions drive more engagement', description: `Posts with a question in the hook average ${avgQ.toFixed(1)}% vs ${avgNQ.toFixed(1)}% for statements.` });
    }
  }

  const highSaves = allMetrics.filter((m) => m.impressions > 0 && m.saves / m.impressions > 0.02);
  if (highSaves.length > 0) {
    insights.push({ type: 'positive', title: 'Educational posts generate saves', description: `${highSaves.length} post${highSaves.length !== 1 ? 's' : ''} with high save rates — checklist and how-to formats are working well.` });
  }

  const highClickLowLead = allMetrics.filter((m) => m.linkClicks >= 5 && m.leads === 0);
  if (highClickLowLead.length > 0) {
    insights.push({ type: 'warning', title: 'Clicks not converting to leads', description: `${highClickLowLead.length} post${highClickLowLead.length !== 1 ? 's' : ''} with clicks but zero leads. Review the landing page or form experience.` });
  }

  const campaignsNoMetrics = campaignSummaries.length === 0 && published.filter((d) => d.campaignId).length > 0;
  if (campaignsNoMetrics) {
    insights.push({ type: 'info', title: 'Campaign posts have no metrics yet', description: 'Add performance data to published campaign posts to unlock campaign-level insights.' });
  }

  return insights;
}

export function duplicateDraftAsRemix(original: ContentDraft): ContentDraft {
  const now = new Date().toISOString();
  return {
    ...original,
    id: generateId(),
    topic: `Remix of: ${original.topic}`,
    status: 'Draft',
    createdAt: now,
    updatedAt: now,
    scheduledAt: undefined,
    approvedAt: undefined,
    publishedAt: undefined,
    lastReviewedAt: undefined,
    reviewerComments: [],
    approvalHistory: [],
    assignedReviewer: undefined,
    // Keep versionHistory as source reference, campaignId/campaignName carry over
  };
}

// ─── Sample Data ────────────────────────────────────────────────────────────

export function seedSampleData(): void {
  if (getAllDrafts().length > 0) return;

  const now = Date.now();
  const day = 86400000;

  const samples: ContentDraft[] = [
    // ── 1. EOR — LinkedIn thought leadership (Approved, scheduled) ──────────
    {
      id: generateId(),
      topic: 'Hiring in Southeast Asia Without Setting Up a Local Entity',
      campaignId: 'eor-lead-gen',
      campaignName: 'EOR Lead Generation',
      campaignPillar: 'Regional Market',
      campaignGoal: 'Lead Generation',
      platform: 'LinkedIn',
      audience: 'C-Suite Executives and Regional Expansion Teams',
      goal: 'Lead Generation',
      tone: 'Thought Leadership',
      status: 'Approved',
      campaign: 'EOR Lead Gen Q2',
      createdAt: new Date(now - 5 * day).toISOString(),
      updatedAt: new Date(now - 1 * day).toISOString(),
      scheduledAt: new Date(now + 2 * day).toISOString(),
      editedDraft: {
        hook: `Hiring your first employee in Malaysia does not require a Malaysian entity. Most companies expanding into SEA don't realise this — and it costs them months.`,
        caption: `The standard advice for companies entering Southeast Asia goes: incorporate locally, then hire.

That sequence is slow. For companies that need operational teams in market quickly, there is a better path.

What the fastest-moving regional businesses actually do:

→ Deploy via Employer of Record (EOR) first — operational in days, not months
→ Test market conditions with real headcount before committing to entity costs and legal overhead
→ Build statutory compliance through a specialist from day one — contracts, CPF/EPF/SSO, benefits, all handled
→ Convert to a permanent local entity later, when the business case is proven

This is not a workaround. It is how sophisticated companies approach regional expansion.

Elitez EOR covers Singapore, Malaysia, Thailand, Indonesia, Philippines, and Vietnam. We act as the legal employer while your team member works exclusively for you — fully compliant, without an entity.

The organisations winning in Southeast Asia are not the ones with the largest legal budgets. They are the ones who move decisively — and structure expansion to reduce irreversible commitments until the model is proven.`,
        cta: `If regional expansion is on your agenda this year, let's talk about what the fastest path actually looks like. Connect with us or visit elitez.asia.`,
        hashtags: ['#EmployerOfRecord', '#SEAExpansion', '#ElitezGroup', '#RegionalHR', '#MarketEntry', '#HRStrategy', '#Singapore'],
        visualDirection: `Professional thought leadership card. Dark navy background (#0F172A), white headline "Hire first. Expand smarter." in large type. Elitez logo bottom right. LinkedIn landscape 1200×627px.`,
      },
    },

    // ── 2. Job Redesign+ — Educational carousel (Draft) ────────────────────
    {
      id: generateId(),
      topic: 'Job Redesign+: How Singapore Companies Can Access Government Co-Funding',
      campaignId: 'job-redesign-education',
      campaignName: 'Job Redesign+ Education',
      campaignPillar: 'HR Insights',
      campaignGoal: 'Lead Generation',
      platform: 'LinkedIn',
      audience: 'HR Directors and Business Owners in Singapore',
      goal: 'Lead Generation',
      tone: 'Educational',
      status: 'Draft',
      campaign: 'Job Redesign Campaign',
      createdAt: new Date(now - 3 * day).toISOString(),
      updatedAt: new Date(now - 1 * day).toISOString(),
      editedDraft: {
        hook: `Singapore companies can get government co-funding to redesign roles and improve workforce productivity. Most companies either don't know it exists — or find the process too complex to pursue. 🔖`,
        caption: `Here is what HR Directors and business owners in Singapore need to know about Job Redesign+.

━━━━━━━━━━━━━━━━━
📌 WHAT JOB REDESIGN+ IS
A structured programme that helps companies redesign roles and workflows for greater productivity, better employee engagement, and digital readiness — with government co-funding support available for eligible companies.
━━━━━━━━━━━━━━━━━
📌 WHO IS ELIGIBLE
Singapore-registered companies that want to redesign roles to improve productivity, adopt technology, or manage workforce transitions. Specific eligibility criteria apply — and Elitez can help you assess yours.
━━━━━━━━━━━━━━━━━
📌 WHAT THE FUNDING COVERS
Co-funding for the implementation costs of job redesign initiatives — including the specialist consulting fees, training required as part of the redesign, and documentation of the new role structures.
━━━━━━━━━━━━━━━━━
📌 HOW TO QUALIFY — 4 STEPS
1️⃣ Identify the roles and workflows you want to redesign
2️⃣ Engage an accredited Job Redesign consultant (Elitez is an approved partner)
3️⃣ Complete the redesign with proper documentation and employee consultation
4️⃣ Submit the co-funding application with supporting evidence
━━━━━━━━━━━━━━━━━
📌 HOW ELITEZ HELPS
Elitez has helped Singapore companies successfully implement Job Redesign+ and access government grants. We manage the methodology, documentation, and application process end-to-end.
━━━━━━━━━━━━━━━━━
Share this with a colleague who is managing workforce productivity or digitalisation in Singapore. Questions? Drop them below — we answer every one.`,
        cta: `If your company is considering Job Redesign+ and you want to know if you qualify — that is a 20-minute conversation. Connect with us or visit elitez.asia.`,
        hashtags: ['#JobRedesign', '#Singapore', '#ElitezGroup', '#WorkforceProductivity', '#GovernmentGrants', '#HRSingapore', '#SkillsFuture'],
        visualDirection: `Carousel format: Slide 1 — "Job Redesign+: Your Guide to Government Co-Funding" on Elitez brand blue. Slides 2–5 — one section per slide (What/Who/Funding/Steps), consistent icon + headline layout. Final slide: Elitez logo, elitez.asia, CTA. LinkedIn carousel dimensions.`,
      },
    },

    // ── 3. Temp staffing — Punchy LinkedIn (In Review) ──────────────────────
    {
      id: generateId(),
      topic: 'When Contract Staffing Is Smarter Than Permanent Hiring',
      platform: 'LinkedIn',
      audience: 'Operations Managers and CFOs',
      goal: 'Awareness',
      tone: 'Bold',
      status: 'In Review',
      campaign: 'Temp Staffing Push',
      campaignId: 'temp-staffing-push',
      campaignName: 'Temporary Staffing Push',
      campaignPillar: 'Employer Solutions',
      campaignGoal: 'Lead Generation',
      createdAt: new Date(now - 2 * day).toISOString(),
      updatedAt: new Date(now).toISOString(),
      editedDraft: {
        hook: `Not every staffing need is a permanent one. The companies spending the most on recruitment are often the ones hiring permanently for roles that only needed to exist for 6 months. ↓`,
        caption: `Operations and finance leaders — this is for you.

Permanent headcount for temporary work is expensive in both directions:

⚡ Recruitment fees and onboarding costs for a role that ends in one quarter
⚡ Severance and retrenchment costs when demand normalises
⚡ Management overhead managing transitions that a contract structure would have avoided

The smarter structure for uncertain or project-based demand:

→ Permanent core: your strategic, long-term functions
→ Contract layer: your project-based, seasonal, and variable roles

Elitez deploys pre-screened contract workers across Singapore and the region — typically within days, not weeks.

We handle payroll, compliance, and admin. You get operational headcount without long-term commitment.`,
        cta: `What percentage of your current headcount is covering work that might not exist in 12 months? Worth thinking about. Connect with us if you want to explore what a contract model looks like for your business.`,
        hashtags: ['#ContractStaffing', '#WorkforceStrategy', '#ElitezGroup', '#HRSingapore', '#OperationsManagement'],
        visualDirection: `Bold, high-contrast design. Dark navy background, white headline text, Elitez indigo accent. Key statement as hero: "Permanent headcount for temporary work is a structural risk." No stock photos. Square 1080×1080px.`,
      },
    },

    // ── 4. Payroll — Facebook awareness post (Approved, scheduled) ──────────
    {
      id: generateId(),
      topic: '5 Signs You Need to Outsource Your Payroll Function',
      campaignId: 'payroll-outsourcing',
      campaignName: 'Payroll Outsourcing Education',
      campaignPillar: 'HR Insights',
      campaignGoal: 'Awareness',
      platform: 'Facebook',
      audience: 'SME Business Owners and Finance Managers',
      goal: 'Awareness',
      tone: 'Educational',
      status: 'Approved',
      campaign: 'Payroll Awareness Q2',
      createdAt: new Date(now - 7 * day).toISOString(),
      updatedAt: new Date(now - 3 * day).toISOString(),
      scheduledAt: new Date(now + 4 * day).toISOString(),
      editedDraft: {
        hook: `Running payroll in-house looks cheaper than outsourcing — until you add up the real costs. Here are 5 signs it is time to reconsider.`,
        caption: `Payroll is one of those functions that feels manageable — right up until it isn't.

Here are 5 signs your payroll setup may be costing you more than it saves:

1️⃣ Your team spends more than 2 days per month on payroll admin
The time cost of in-house payroll — chasing timesheets, correcting errors, filing statutory submissions — rarely gets counted as a cost. It should.

2️⃣ You have made at least one statutory compliance error in the past 12 months
A missed CPF submission, an incorrect EPF calculation, or a delayed filing is not just an inconvenience. In most SEA jurisdictions, it triggers penalties and official scrutiny.

3️⃣ You are operating in more than one country
Multi-country payroll requires jurisdiction-specific knowledge (CPF, EPF, SSO, BPJS) that most in-house generalist teams do not have and cannot maintain reliably.

4️⃣ Your payroll person has left — or is about to
Payroll knowledge is concentrated. When it walks out the door, the disruption and rehiring cost typically exceeds a year of outsourced payroll fees.

5️⃣ You are not confident your payroll is fully compliant right now
If that uncertainty exists, it is worth resolving before a payroll audit does it for you.

Elitez processes multi-country payroll with full statutory compliance across Singapore, Malaysia, Thailand, Indonesia, Philippines, and Vietnam.`,
        cta: `If any of these signs sound familiar, it is worth a conversation. Visit elitez.asia or send us a message — we are happy to walk through what outsourced payroll looks like for your specific situation.`,
        hashtags: ['#Payroll', '#PayrollOutsourcing', '#ElitezGroup', '#SMEBusiness', '#HRCompliance', '#Singapore'],
        visualDirection: `Carousel: Slide 1 — "5 Signs You Need to Outsource Your Payroll" on Elitez blue. Slides 2–6 — one sign per slide, numbered icon + headline + 2-line explanation. Final slide: Elitez Payroll & HR Admin, elitez.asia. Facebook dimensions (1200×628px).`,
      },
    },

    // ── 5. Career Hub — Instagram jobseeker post (Scheduled) ────────────────
    {
      id: generateId(),
      topic: 'Resume Tips for Fresh Graduates Entering the Singapore Job Market',
      campaignId: 'career-hub-jobseeker',
      campaignName: 'Career Hub Jobseeker Tips',
      campaignPillar: 'Jobseeker Support',
      campaignGoal: 'Jobseeker Education',
      platform: 'Instagram',
      audience: 'Fresh Graduates and Early-Career Professionals',
      goal: 'Jobseeker Education',
      tone: 'Friendly',
      status: 'Scheduled',
      campaign: 'Career Hub Series',
      createdAt: new Date(now - 4 * day).toISOString(),
      updatedAt: new Date(now - 1 * day).toISOString(),
      scheduledAt: new Date(now + 1 * day).toISOString(),
      editedDraft: {
        hook: `Your resume has about 6 seconds of attention before a recruiter decides whether to read further. Here is how to make those 6 seconds count. 🔖`,
        caption: `Fresh graduates — this one is for you.

Most resumes are not rejected because the candidate is unqualified. They are rejected because the opening does not immediately show fit for the role.

Here is what actually makes the difference:

✅ Lead with a clear, role-specific opening summary — not a generic objective statement
✅ Match your language to the job description — keywords matter more than design
✅ Quantify wherever possible — "increased sales by 20%" beats "helped grow sales" every time
✅ One page is almost always enough for fresh graduates — two pages is rarely a benefit at this stage
✅ Your email address and LinkedIn URL should be current and professional

And the things that do not matter as much as you think:
— Resume templates and fancy design
— A long list of soft skills ("team player," "fast learner")
— Listing every module you took in school

The fundamentals above will get you further than most design upgrades.

Elitez Career Hub works with fresh graduates and early-career professionals to build the skills and strategy that get interview calls — not just applications submitted.`,
        cta: `Save this for your next resume update. And if you want a fresh pair of eyes on your resume — that is what Career Hub is for. Link in bio or visit elitez.asia.`,
        hashtags: ['#ResumeTips', '#FreshGraduate', '#JobSearch', '#ElitezGroup', '#CareerHub', '#Singapore', '#CareerTips'],
        visualDirection: `Carousel: Slide 1 — "Resume Tips That Actually Work" on warm Elitez branded background. Slides 2–7 — one tip per slide, simple icon + headline + 1-line explanation. Final slide: Elitez Career Hub, elitez.asia, "We help you get hired." Instagram square 1080×1080px.`,
      },
    },

    // ── 6–8. Pipeline drafts (no editedDraft — generate on demand) ──────────
    {
      id: generateId(),
      topic: 'How Executive Search Is Different From Standard Recruitment',
      platform: 'LinkedIn',
      audience: 'CEOs, CHROs, and Board Members',
      goal: 'Awareness',
      tone: 'Thought Leadership',
      status: 'In Review',
      campaign: 'Executive Search Series',
      createdAt: new Date(now - 2 * day).toISOString(),
      updatedAt: new Date(now - 1 * day).toISOString(),
    },
    {
      id: generateId(),
      topic: 'HR Outsourcing for Growing SMEs — When It Makes Sense',
      platform: 'LinkedIn',
      audience: 'SME Business Owners and Finance Directors',
      goal: 'Lead Generation',
      tone: 'Professional',
      status: 'Idea',
      campaign: 'HR Outsourcing Push',
      createdAt: new Date(now).toISOString(),
      updatedAt: new Date(now).toISOString(),
    },
    {
      id: generateId(),
      topic: 'Employer Branding: How HR Leaders Can Attract Better Candidates',
      platform: 'LinkedIn',
      audience: 'HR Managers and Talent Acquisition Teams',
      goal: 'Employer Branding',
      tone: 'Professional',
      status: 'Published',
      campaign: 'Q1 Brand Awareness',
      createdAt: new Date(now - 14 * day).toISOString(),
      updatedAt: new Date(now - 10 * day).toISOString(),
      scheduledAt: new Date(now - 10 * day).toISOString(),
    },
  ];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(samples));
}
