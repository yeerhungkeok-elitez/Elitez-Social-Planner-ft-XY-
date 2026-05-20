export type ContentStatus =
  | 'Idea'
  | 'Draft'
  | 'In Review'
  | 'Changes Requested'
  | 'Approved'
  | 'Scheduled'
  | 'Published';

export type Platform = 'LinkedIn' | 'Facebook' | 'Instagram' | 'Xiaohongshu';

export type ContentGoal =
  | 'Awareness'
  | 'Lead Generation'
  | 'Employer Branding'
  | 'Jobseeker Education'
  | 'Recruitment Marketing';

export type ContentTone =
  | 'Professional'
  | 'Educational'
  | 'Bold'
  | 'Friendly'
  | 'Thought Leadership';

export type ContentFormat =
  | 'Text Post'
  | 'Carousel'
  | 'Short Video'
  | 'Infographic';

export type DraftVersionType = 'professional' | 'punchy' | 'educational';

export type TransformAction =
  | 'make-professional'
  | 'make-less-selling'
  | 'shorten'
  | 'stronger-cta'
  | 'make-educational'
  | 'carousel-outline';

export type FunnelStage = 'Awareness' | 'Consideration' | 'Lead Generation';

export interface ContentAngle {
  id: string;
  title: string;
  hookIdea: string;
  painPoint?: string;
  whyItWorks: string;
  suggestedFormat: ContentFormat;
  ctaDirection?: string;
  visualIdea?: string;
  audienceNote?: string;
  contentPillar?: string;
  funnelStage?: FunnelStage;
}

export interface PostDraft {
  hook: string;
  caption: string;
  cta: string;
  hashtags: string[];
  visualDirection: string;
}

export interface DraftVersions {
  professional: PostDraft;
  punchy: PostDraft;
  educational: PostDraft;
}

export interface DraftScore {
  version: DraftVersionType;
  score: number;
  reason: string;
  bestFor: string;
  recommended?: boolean;
}

export type CommentSection = 'hook' | 'body' | 'cta' | 'hashtags' | 'visual' | 'general';

export type ApprovalAction =
  | 'submitted_for_review'
  | 'changes_requested'
  | 'approved'
  | 'rejected'
  | 'marked_published';

export interface ReviewerComment {
  id: string;
  author: string;
  comment: string;
  section: CommentSection;
  createdAt: string;
  resolved: boolean;
}

export interface ApprovalHistoryEntry {
  id: string;
  action: ApprovalAction;
  actor: string;
  note?: string;
  createdAt: string;
}

export interface VersionSnapshot {
  id: string;
  snapshotTitle: string;
  hook: string;
  caption: string;
  cta: string;
  hashtags: string[];
  visualDirection: string;
  createdAt: string;
  createdBy: string;
}

export interface WorkspaceSettings {
  creatorName: string;
  reviewerName: string;
}

export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettings = {
  creatorName: 'Content Creator',
  reviewerName: 'Marketing Manager',
};

export interface CampaignTemplate {
  id: string;
  name: string;
  description: string;
  targetAudience: string;
  primaryGoal: ContentGoal;
  recommendedPlatforms: Platform[];
  contentPillars: string[];
  suggestedTopics: string[];
  hookExamples: string[];
  ctaExamples: string[];
  visualDirections: string[];
  postingFrequency: string;
  funnelStage: FunnelStage;
  relatedService: string;
  defaultTone: ContentTone;
  accentColor: string;
}

export interface ContentDraft {
  id: string;
  topic: string;
  platform: Platform;
  audience: string;
  goal: ContentGoal;
  tone: ContentTone;
  status: ContentStatus;
  campaign: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  scheduledAt?: string;
  selectedAngle?: ContentAngle;
  angles?: ContentAngle[];
  versions?: DraftVersions;
  scores?: DraftScore[];
  selectedVersion?: DraftVersionType;
  editedDraft?: PostDraft;
  attachedImages?: string[];
  notes?: string;
  campaignId?: string;
  campaignName?: string;
  campaignPillar?: string;
  campaignGoal?: string;
  assignedReviewer?: string;
  reviewerComments?: ReviewerComment[];
  approvalHistory?: ApprovalHistoryEntry[];
  versionHistory?: VersionSnapshot[];
  lastReviewedAt?: string;
  approvedAt?: string;
  publishedAt?: string;
  performanceId?: string;
  marketSignalId?: string;
  whyNow?: string;
  freshnessScore?: number;
  trendSourceType?: string;
  trendSourceName?: string;
}

// ─── Performance Tracker ─────────────────────────────────────────────────────

export type PerformanceStatus = 'No Metrics' | 'Low' | 'Average' | 'Strong';

export interface PerformanceMetrics {
  id: string;
  draftId: string;
  platform: Platform;
  publishedDate: string;
  impressions: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  linkClicks: number;
  enquiries: number;
  leads: number;
  engagementRate: number;
  clickThroughRate: number;
  leadConversionRate: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignPerformanceSummary {
  campaignId: string;
  campaignName: string;
  publishedCount: number;
  postsWithMetrics: number;
  avgEngagementRate: number;
  totalLinkClicks: number;
  totalLeads: number;
  bestPostHook: string;
  recommendation: string;
}

export interface PlatformPerformanceSummary {
  platform: Platform;
  publishedCount: number;
  postsWithMetrics: number;
  avgEngagementRate: number;
  totalClicks: number;
  totalLeads: number;
  bestCampaign: string;
}

export interface ContentLearningInsight {
  type: 'positive' | 'warning' | 'info';
  title: string;
  description: string;
}

// ─── Market Intelligence ──────────────────────────────────────────────────────

export type SignalSourceType =
  | 'government'
  | 'linkedin'
  | 'competitor'
  | 'news'
  | 'google_trends'
  | 'internal_performance'
  | 'manual';

export type SignalRegion = 'Singapore' | 'Malaysia' | 'SEA' | 'Global';

export type SignalAudience = 'Employers' | 'Jobseekers' | 'HR Leaders' | 'SMEs' | 'Regional Businesses';

export interface MarketSignal {
  id: string;
  title: string;
  summary: string;
  sourceType: SignalSourceType;
  sourceName: string;
  sourceUrl?: string;
  region: SignalRegion;
  relatedServices: string[];
  relatedCampaigns: string[];
  audience: SignalAudience[];
  trendStrength: number;
  freshnessDate: string;
  expiresAt: string;
  suggestedAngles: string[];
  recommendedFormats: ContentFormat[];
  createdAt: string;
  isManual?: boolean;
}

export interface FreshContentOpportunity {
  id: string;
  signalId: string;
  title: string;
  hook: string;
  whyNow: string;
  targetAudience: string;
  relatedService: string;
  campaignId?: string;
  funnelStage: string;
  suggestedFormat: ContentFormat;
  cta: string;
  visualIdea: string;
  freshnessScore: number;
  repetitionRisk: 'low' | 'medium' | 'high';
  usedAt?: string;
}

export interface IdeaFormData {
  topic: string;
  platform: Platform;
  audience: string;
  goal: ContentGoal;
  tone: ContentTone;
  campaign: string;
}

// Brand Brain editable overrides stored in localStorage
export interface BrandBrainOverrides {
  proofPoints: string[];
  doThis: string[];
  avoidThis: string[];
  ctaTemplates: string[];
  bannedPhrases: string[];
  lastUpdated?: string;
}

export const DEFAULT_BRAND_BRAIN_OVERRIDES: BrandBrainOverrides = {
  proofPoints: [
    'Founded in Singapore in 2009',
    '15+ years of HR expertise',
    'Regional presence across Southeast Asia',
    'Supports both employers and jobseekers',
    'Multi-country HR solutions across 6 SEA markets',
    'Compliance expertise across multiple SEA jurisdictions',
    'Trusted by 500+ client organisations',
  ],
  doThis: [
    'Lead with value, not the product',
    'Use short, clear sentences',
    'Back claims with 15 years of expertise or client numbers',
    'Acknowledge the reader\'s real challenges',
    'Write for SME decision-makers — clear, not complex',
    'Use specific examples and regional context',
  ],
  avoidThis: [
    'Hard-sell language or pressure tactics',
    'Vague claims without proof points',
    'Overly corporate jargon',
    'Boastful statements without evidence',
    'Generic HR advice not linked to Elitez expertise',
  ],
  ctaTemplates: [
    'Connect with us to explore how Elitez can help.',
    'Drop a comment — what\'s your experience with this?',
    'Follow Elitez for weekly HR insights across Southeast Asia.',
    'Visit elitez.asia to learn more about our solutions.',
    'Book a free consultation with our specialists today.',
    'Share this with a colleague who needs to see it. 👇',
    'Tag someone who\'d find this useful.',
    'What\'s your take? Tell us in the comments.',
  ],
  bannedPhrases: [
    'Don\'t miss out',
    'Limited time offer',
    'Act now',
    'Best in class',
    'World-class',
    'Synergy',
    'Leverage our expertise',
    'Game-changer',
  ],
};
