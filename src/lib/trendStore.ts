import { MarketSignal, FreshContentOpportunity, ContentFormat } from '@/types';
import { getAllDrafts } from '@/lib/storage';

const SIGNALS_KEY = 'elitez_market_signals';
const USED_OPPORTUNITIES_KEY = 'elitez_used_opportunities';

// ─── Seed signals ─────────────────────────────────────────────────────────────

const today = () => new Date().toISOString().split('T')[0];

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

const SEED_SIGNALS: MarketSignal[] = [
  {
    id: 'cautious-hiring-sentiment',
    title: 'Employers Slowing Headcount Despite Talent Gaps',
    summary: 'MOM and regional surveys show companies are adopting a "hire cautiously" stance in 2025, even where skill shortages persist. Decision cycles are longer and roles are going unfilled for months.',
    sourceType: 'government',
    sourceName: 'MOM Singapore Labour Report Q1 2025',
    region: 'Singapore',
    relatedServices: ['Recruitment', 'Workforce Planning'],
    relatedCampaigns: ['hiring-made-easy', 'smarter-hiring'],
    audience: ['Employers', 'HR Leaders', 'SMEs'],
    trendStrength: 8,
    freshnessDate: today(),
    expiresAt: daysFromNow(14),
    suggestedAngles: [
      'Why waiting to hire costs more than acting now',
      'How to right-size headcount without losing momentum',
      'What the talent gap means for SME employers in SG',
    ],
    recommendedFormats: ['Carousel', 'Text Post'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ai-changing-hr',
    title: 'AI Is Reshaping HR Roles — But Most SMEs Aren\'t Ready',
    summary: 'LinkedIn Workforce Insights reports that HR functions using AI tools see 30% faster screening times, but 70% of SMEs in SEA have not started adopting AI in their hiring process.',
    sourceType: 'linkedin',
    sourceName: 'LinkedIn Workforce Insights 2025',
    region: 'SEA',
    relatedServices: ['HR Technology', 'Recruitment'],
    relatedCampaigns: ['hr-compliance', 'smarter-hiring'],
    audience: ['HR Leaders', 'Employers', 'SMEs'],
    trendStrength: 9,
    freshnessDate: today(),
    expiresAt: daysFromNow(21),
    suggestedAngles: [
      'What AI actually does (and doesn\'t do) in hiring',
      'How Elitez combines tech + human expertise',
      'The 3 HR tasks most improved by AI screening',
    ],
    recommendedFormats: ['Carousel', 'Short Video'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'skills-based-hiring',
    title: 'Skills-Based Hiring Is Replacing Degree Requirements',
    summary: 'Global and regional employers are dropping degree requirements for up to 40% of roles, prioritising demonstrable skills over credentials — a shift driven by talent scarcity and reskilling agendas.',
    sourceType: 'news',
    sourceName: 'HR Asia & CNA Business 2025',
    region: 'Global',
    relatedServices: ['Recruitment', 'Talent Assessment'],
    relatedCampaigns: ['jobseeker-launchpad', 'smarter-hiring'],
    audience: ['Employers', 'Jobseekers', 'HR Leaders'],
    trendStrength: 7,
    freshnessDate: today(),
    expiresAt: daysFromNow(30),
    suggestedAngles: [
      'What skills-based hiring means for jobseekers in SEA',
      'How employers can build skills-first JDs',
      'The role of assessment tools in skills-based hiring',
    ],
    recommendedFormats: ['Text Post', 'Carousel', 'Infographic'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'regional-hiring-complexity',
    title: 'Multi-Country Hiring in SEA Is Getting More Complex',
    summary: 'New employment laws in Malaysia (Employment Act amendments) and evolving EP criteria in Singapore are making cross-border workforce management increasingly difficult for regional businesses.',
    sourceType: 'government',
    sourceName: 'MOHR Malaysia & MOM Singapore 2025 Updates',
    region: 'SEA',
    relatedServices: ['HR Compliance', 'Payroll', 'EOR Services'],
    relatedCampaigns: ['hr-compliance', 'sea-expansion'],
    audience: ['Employers', 'Regional Businesses', 'HR Leaders'],
    trendStrength: 8,
    freshnessDate: today(),
    expiresAt: daysFromNow(21),
    suggestedAngles: [
      'Malaysia Employment Act 2025: What changed and why it matters',
      'EP vs S Pass: which route is right for your new hire',
      'How Elitez keeps regional employers compliant across 6 markets',
    ],
    recommendedFormats: ['Carousel', 'Infographic', 'Text Post'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'workforce-productivity-pressure',
    title: 'Productivity Pressure Is Pushing Teams to Do More With Less',
    summary: 'Post-pandemic lean teams are facing burnout and output gaps. Employers are looking for smarter workforce configurations — including flex staffing, contract workers, and output-based KPIs.',
    sourceType: 'linkedin',
    sourceName: 'LinkedIn Global Talent Trends 2025',
    region: 'Global',
    relatedServices: ['Staffing Solutions', 'Workforce Planning', 'Payroll'],
    relatedCampaigns: ['smarter-hiring', 'hiring-made-easy'],
    audience: ['Employers', 'HR Leaders', 'SMEs'],
    trendStrength: 7,
    freshnessDate: today(),
    expiresAt: daysFromNow(14),
    suggestedAngles: [
      'Why contract staffing beats permanent hiring right now',
      'How to measure team output without burning people out',
      'Flex staffing: the productivity hack SMEs are missing',
    ],
    recommendedFormats: ['Text Post', 'Carousel'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'candidate-expectations-shifting',
    title: 'Candidates Now Expect Flexibility, Purpose, and Fast Responses',
    summary: 'Jobseeker surveys across SEA show that 65% of candidates drop out of hiring processes that take more than 2 weeks. Flexibility and employer brand now outrank salary as top decision factors for mid-career talent.',
    sourceType: 'news',
    sourceName: 'JobStreet & MyCareersFuture 2025 Candidate Survey',
    region: 'SEA',
    relatedServices: ['Employer Branding', 'Recruitment'],
    relatedCampaigns: ['employer-brand-builder', 'jobseeker-launchpad'],
    audience: ['Employers', 'Jobseekers', 'HR Leaders'],
    trendStrength: 8,
    freshnessDate: today(),
    expiresAt: daysFromNow(21),
    suggestedAngles: [
      'Why your JD is losing candidates before they even apply',
      'The 2-week hiring deadline: how to hit it every time',
      'What jobseekers in SEA really want in 2025',
    ],
    recommendedFormats: ['Text Post', 'Short Video', 'Carousel'],
    createdAt: new Date().toISOString(),
  },
];

// ─── Opportunity templates ────────────────────────────────────────────────────

interface OpportunityTemplate {
  id: string;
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
}

const OPPORTUNITY_TEMPLATES: Record<string, OpportunityTemplate[]> = {
  'cautious-hiring-sentiment': [
    {
      id: 'cautious-hiring-1',
      title: 'The Real Cost of a Vacant Role',
      hook: 'Every month a role sits empty costs you more than the salary you\'re saving.',
      whyNow: 'Employers are slowing down hiring while talent gaps widen — the mismatch is creating hidden productivity costs right now.',
      targetAudience: 'SME Employers',
      relatedService: 'Recruitment',
      campaignId: 'hiring-made-easy',
      funnelStage: 'Awareness',
      suggestedFormat: 'Text Post',
      cta: 'Connect with us to explore how Elitez can help you fill roles faster.',
      visualIdea: 'Simple calculator visual: vacancy months × team productivity loss',
    },
    {
      id: 'cautious-hiring-2',
      title: 'Why "Wait and See" Hiring Backfires',
      hook: 'Pausing hiring to save costs? Here\'s what it\'s actually costing you.',
      whyNow: 'Q1 MOM data shows headcount freezes are hurting output for SEA employers — timely angle for decision-makers.',
      targetAudience: 'HR Leaders',
      relatedService: 'Workforce Planning',
      campaignId: 'smarter-hiring',
      funnelStage: 'Consideration',
      suggestedFormat: 'Carousel',
      cta: 'Book a free workforce planning consultation with Elitez.',
      visualIdea: 'Before/after: team with gap vs. team with strategic hire',
    },
    {
      id: 'cautious-hiring-3',
      title: '3 Signs Your Team Is Running on Empty',
      hook: 'If your best people are doing 3 jobs, something has to give.',
      whyNow: 'Lean teams under pressure is the dominant employer story in SEA right now.',
      targetAudience: 'SME Employers',
      relatedService: 'Staffing Solutions',
      funnelStage: 'Awareness',
      suggestedFormat: 'Carousel',
      cta: 'Explore Elitez staffing solutions — flexible hiring without the overhead.',
      visualIdea: 'Checklist card: 3 warning signs illustrated simply',
    },
  ],
  'ai-changing-hr': [
    {
      id: 'ai-hr-1',
      title: 'What AI Can and Can\'t Do in Hiring',
      hook: 'AI won\'t replace your recruiter. But it will replace the ones who don\'t use it.',
      whyNow: 'The AI-in-HR conversation is peaking — employers are anxious about where to start.',
      targetAudience: 'HR Leaders',
      relatedService: 'HR Technology',
      campaignId: 'smarter-hiring',
      funnelStage: 'Awareness',
      suggestedFormat: 'Carousel',
      cta: 'Follow Elitez for practical HR tech insights every week.',
      visualIdea: 'Two columns: AI does this / human does this',
    },
    {
      id: 'ai-hr-2',
      title: 'How We Use AI to Screen Without Losing the Human Touch',
      hook: '30% faster screening. Same quality of hire. Here\'s how Elitez does it.',
      whyNow: 'LinkedIn data shows most SMEs aren\'t using AI yet — perfect time to position Elitez as ahead of the curve.',
      targetAudience: 'Employers',
      relatedService: 'Recruitment',
      campaignId: 'smarter-hiring',
      funnelStage: 'Consideration',
      suggestedFormat: 'Text Post',
      cta: 'Let\'s talk about smarter hiring — book a discovery call.',
      visualIdea: 'Side-by-side: traditional screening timeline vs. AI-assisted',
    },
    {
      id: 'ai-hr-3',
      title: 'The 3 HR Tasks AI Does Better Than Humans',
      hook: 'Stop spending 40% of your week on tasks AI can do in minutes.',
      whyNow: 'SMEs are feeling admin pressure — AI efficiency is an immediately relatable angle.',
      targetAudience: 'SMEs',
      relatedService: 'HR Technology',
      funnelStage: 'Awareness',
      suggestedFormat: 'Carousel',
      cta: 'Visit elitez.asia to learn more about our solutions.',
      visualIdea: 'Icon-based list: task, time saved, what human focus shifts to',
    },
  ],
  'skills-based-hiring': [
    {
      id: 'skills-1',
      title: 'Degree or No Degree? The Hiring Rule Is Changing',
      hook: '40% of roles no longer require a degree. Is your JD still filtering out great candidates?',
      whyNow: 'Skills-based hiring is the most-discussed talent acquisition shift of 2025.',
      targetAudience: 'Employers',
      relatedService: 'Recruitment',
      campaignId: 'smarter-hiring',
      funnelStage: 'Awareness',
      suggestedFormat: 'Text Post',
      cta: 'Drop a comment — do you still require degrees for most roles?',
      visualIdea: 'Before/after JD comparison — degree requirement removed',
    },
    {
      id: 'skills-2',
      title: 'For Jobseekers: How to Stand Out Without a Degree',
      hook: 'Your skills matter more than your scroll. Here\'s how to prove it.',
      whyNow: 'Jobseekers are hungry for practical advice as employers shift to skills-based JDs.',
      targetAudience: 'Jobseekers',
      relatedService: 'Talent Assessment',
      campaignId: 'jobseeker-launchpad',
      funnelStage: 'Jobseeker Education',
      suggestedFormat: 'Carousel',
      cta: 'Visit elitez.asia to explore open roles that value your skills.',
      visualIdea: 'Portfolio items that replace degree signals — visual checklist',
    },
    {
      id: 'skills-3',
      title: 'Build a Skills-First Job Description in 5 Steps',
      hook: 'Better JDs attract better candidates. Here\'s a skills-first template you can use today.',
      whyNow: 'Employers are actively updating JD templates across SEA — practical content performs well right now.',
      targetAudience: 'HR Leaders',
      relatedService: 'Recruitment',
      funnelStage: 'Consideration',
      suggestedFormat: 'Infographic',
      cta: 'Share this with your hiring manager. 👇',
      visualIdea: 'Step-by-step JD template with callouts',
    },
  ],
  'regional-hiring-complexity': [
    {
      id: 'regional-1',
      title: 'Malaysia Employment Act 2025: What\'s Changed',
      hook: 'Malaysia just updated its Employment Act. Here\'s what every employer needs to know.',
      whyNow: 'The amendments are live — employers are scrambling to understand compliance obligations.',
      targetAudience: 'Regional Businesses',
      relatedService: 'HR Compliance',
      campaignId: 'hr-compliance',
      funnelStage: 'Awareness',
      suggestedFormat: 'Carousel',
      cta: 'Connect with us to explore how Elitez can help you stay compliant.',
      visualIdea: 'Side-by-side: old rule vs. new rule, 5 key changes',
    },
    {
      id: 'regional-2',
      title: 'EP vs S Pass in 2025: A Quick Decision Guide',
      hook: 'Hiring a foreigner in Singapore? Here\'s which pass route fits your role.',
      whyNow: 'EP criteria updates in late 2024 are still causing confusion among employers mid-2025.',
      targetAudience: 'Employers',
      relatedService: 'HR Compliance',
      campaignId: 'sea-expansion',
      funnelStage: 'Consideration',
      suggestedFormat: 'Infographic',
      cta: 'Book a free consultation with our compliance specialists.',
      visualIdea: 'Decision tree: role salary → EP or S Pass → checklist',
    },
    {
      id: 'regional-3',
      title: 'Managing HR Across 3 Countries? This Is What You Need',
      hook: 'One company, three employment laws. How regional businesses stay compliant without a legal team.',
      whyNow: 'Regional expansion is accelerating post-COVID — multi-country compliance is a live pain point.',
      targetAudience: 'Regional Businesses',
      relatedService: 'EOR Services',
      campaignId: 'sea-expansion',
      funnelStage: 'Lead Generation',
      suggestedFormat: 'Text Post',
      cta: 'Let\'s talk. Elitez manages HR compliance across 6 SEA markets.',
      visualIdea: 'SEA map with 6 country flags and Elitez coverage areas',
    },
  ],
  'workforce-productivity-pressure': [
    {
      id: 'productivity-1',
      title: 'Why Contract Staffing Beats Permanent Hiring Right Now',
      hook: 'Hiring a full-timer for a project-based role? There\'s a smarter way.',
      whyNow: 'Lean teams and budget pressure make contract staffing the most cost-effective answer for many employers today.',
      targetAudience: 'SME Employers',
      relatedService: 'Staffing Solutions',
      campaignId: 'hiring-made-easy',
      funnelStage: 'Consideration',
      suggestedFormat: 'Text Post',
      cta: 'Explore Elitez contract staffing — scale up without long-term overhead.',
      visualIdea: 'Cost comparison: contract vs. permanent total cost of employment',
    },
    {
      id: 'productivity-2',
      title: 'The Flex Staffing Model: Built for Lean Teams',
      hook: 'You don\'t need to hire 3 people. You need the right 1, at the right time.',
      whyNow: 'Productivity pressure is the #1 employer pain point across SEA right now.',
      targetAudience: 'HR Leaders',
      relatedService: 'Staffing Solutions',
      campaignId: 'smarter-hiring',
      funnelStage: 'Awareness',
      suggestedFormat: 'Carousel',
      cta: 'Follow Elitez for weekly HR insights across Southeast Asia.',
      visualIdea: 'Flexible staffing model diagram: core team + flex layer',
    },
    {
      id: 'productivity-3',
      title: 'How to Measure Team Output Without Burning People Out',
      hook: 'KPIs are not the same as output. Here\'s how high-performing teams measure what matters.',
      whyNow: 'Burnout and output gaps are co-occurring — employers need frameworks, not just motivation.',
      targetAudience: 'Employers',
      relatedService: 'Workforce Planning',
      funnelStage: 'Awareness',
      suggestedFormat: 'Carousel',
      cta: 'What\'s your take? Tell us in the comments.',
      visualIdea: 'Output scorecard template: role, key output, measurable signal',
    },
  ],
  'candidate-expectations-shifting': [
    {
      id: 'candidate-1',
      title: 'Why Candidates Ghost After Your Interview',
      hook: '65% of candidates drop out of processes longer than 2 weeks. Is yours too slow?',
      whyNow: 'Candidate dropout rates are at a 5-year high in SEA — employers need this data now.',
      targetAudience: 'Employers',
      relatedService: 'Recruitment',
      campaignId: 'employer-brand-builder',
      funnelStage: 'Awareness',
      suggestedFormat: 'Text Post',
      cta: 'Drop a comment — what\'s your current average time-to-offer?',
      visualIdea: 'Funnel showing candidate drop-off at each stage',
    },
    {
      id: 'candidate-2',
      title: 'What Jobseekers in SEA Really Want in 2025',
      hook: 'Salary is no longer #1. Here\'s what mid-career talent is actually looking for.',
      whyNow: 'Latest JobStreet data shows a major shift in candidate priorities — fresh, relevant content.',
      targetAudience: 'Jobseekers',
      relatedService: 'Employer Branding',
      campaignId: 'jobseeker-launchpad',
      funnelStage: 'Jobseeker Education',
      suggestedFormat: 'Carousel',
      cta: 'Follow Elitez for tips on finding the right opportunity in SEA.',
      visualIdea: 'Ranked list: top 5 candidate priorities, with icons',
    },
    {
      id: 'candidate-3',
      title: 'Build an Employer Brand That Attracts Without Advertising',
      hook: 'Your best candidates are already watching you. What are they seeing?',
      whyNow: 'Employer brand is now the #1 factor in attracting passive talent — a timely, high-value angle.',
      targetAudience: 'HR Leaders',
      relatedService: 'Employer Branding',
      campaignId: 'employer-brand-builder',
      funnelStage: 'Employer Branding',
      suggestedFormat: 'Carousel',
      cta: 'Connect with us to explore how Elitez can help build your employer brand.',
      visualIdea: 'Brand touchpoint map: LinkedIn → Glassdoor → JD → Interview',
    },
  ],
};

// ─── Storage helpers ──────────────────────────────────────────────────────────

export function getMarketSignals(): MarketSignal[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SIGNALS_KEY);
    return raw ? (JSON.parse(raw) as MarketSignal[]) : [];
  } catch {
    return [];
  }
}

function saveSignals(signals: MarketSignal[]): void {
  localStorage.setItem(SIGNALS_KEY, JSON.stringify(signals));
}

export function saveMarketSignal(signal: MarketSignal): void {
  const signals = getMarketSignals();
  const idx = signals.findIndex((s) => s.id === signal.id);
  if (idx >= 0) {
    signals[idx] = signal;
  } else {
    signals.unshift(signal);
  }
  saveSignals(signals);
}

export function updateMarketSignal(signal: MarketSignal): void {
  saveMarketSignal(signal);
}

export function deleteMarketSignal(id: string): void {
  saveSignals(getMarketSignals().filter((s) => s.id !== id));
}

export function getUsedOpportunityIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(USED_OPPORTUNITIES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function markOpportunityUsed(opportunityId: string): void {
  const used = getUsedOpportunityIds();
  if (!used.includes(opportunityId)) {
    used.push(opportunityId);
    localStorage.setItem(USED_OPPORTUNITIES_KEY, JSON.stringify(used));
  }
}

// ─── Seeding ──────────────────────────────────────────────────────────────────

export function seedDailyMarketSignals(): void {
  if (typeof window === 'undefined') return;
  const existing = getMarketSignals();
  const existingIds = new Set(existing.map((s) => s.id));
  for (const signal of SEED_SIGNALS) {
    if (!existingIds.has(signal.id)) {
      saveMarketSignal(signal);
    }
  }
}

export function getTodaySignals(): MarketSignal[] {
  seedDailyMarketSignals();
  return getMarketSignals().filter((s) => !s.expiresAt || new Date(s.expiresAt) >= new Date());
}

export function getSignalsByService(service: string): MarketSignal[] {
  return getTodaySignals().filter((s) =>
    s.relatedServices.some((rs) => rs.toLowerCase() === service.toLowerCase())
  );
}

// ─── Freshness & repetition ───────────────────────────────────────────────────

export function calculateFreshnessScore(signal: MarketSignal): number {
  const daysSince = Math.floor(
    (Date.now() - new Date(signal.freshnessDate).getTime()) / (1000 * 60 * 60 * 24)
  );
  const decay = Math.min(daysSince * 0.3, 4);
  return Math.max(0, signal.trendStrength - decay);
}

export function calculateRepetitionRisk(
  hook: string,
  title: string
): 'low' | 'medium' | 'high' {
  const drafts = getAllDrafts();
  const significant = (text: string) =>
    text.toLowerCase().split(/\s+/).filter((w) => w.length > 4);

  const inputWords = new Set([...significant(hook), ...significant(title)]);
  let maxOverlap = 0;

  for (const draft of drafts) {
    const topicWords = significant(draft.topic);
    const overlap = topicWords.filter((w) => inputWords.has(w)).length;
    if (overlap > maxOverlap) maxOverlap = overlap;
  }

  if (maxOverlap >= 3) return 'high';
  if (maxOverlap >= 1) return 'medium';
  return 'low';
}

// ─── Opportunity generation ───────────────────────────────────────────────────

export function getFreshContentOpportunities(signalId?: string): FreshContentOpportunity[] {
  const signals = getTodaySignals();
  const usedIds = getUsedOpportunityIds();
  const results: FreshContentOpportunity[] = [];

  const targetSignals = signalId ? signals.filter((s) => s.id === signalId) : signals;

  for (const signal of targetSignals) {
    const templates = OPPORTUNITY_TEMPLATES[signal.id] ?? [];
    const freshnessScore = calculateFreshnessScore(signal);

    for (const tmpl of templates) {
      results.push({
        id: tmpl.id,
        signalId: signal.id,
        title: tmpl.title,
        hook: tmpl.hook,
        whyNow: tmpl.whyNow,
        targetAudience: tmpl.targetAudience,
        relatedService: tmpl.relatedService,
        campaignId: tmpl.campaignId,
        funnelStage: tmpl.funnelStage,
        suggestedFormat: tmpl.suggestedFormat,
        cta: tmpl.cta,
        visualIdea: tmpl.visualIdea,
        freshnessScore,
        repetitionRisk: calculateRepetitionRisk(tmpl.hook, tmpl.title),
        usedAt: usedIds.includes(tmpl.id) ? 'used' : undefined,
      });
    }
  }

  return results.sort((a, b) => b.freshnessScore - a.freshnessScore);
}

export function getRecentlyUsedIdeas(): string[] {
  return getUsedOpportunityIds();
}

export function getSignalById(id: string): MarketSignal | undefined {
  return getTodaySignals().find((s) => s.id === id);
}
