import {
  ContentAngle,
  ContentFormat,
  ContentGoal,
  ContentTone,
  DraftScore,
  DraftVersions,
  DraftVersionType,
  FunnelStage,
  IdeaFormData,
  Platform,
  PostDraft,
  TransformAction,
} from '@/types';
import { generateId, getBrandBrainOverrides } from './storage';

// ─── Helpers ────────────────────────────────────────────────────────────────

function delay(ms = 1800) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickFormat(goal: ContentGoal, platform: Platform): ContentFormat {
  if (platform === 'Instagram' || platform === 'Xiaohongshu') return 'Carousel';
  const map: Record<ContentGoal, ContentFormat> = {
    Awareness: 'Infographic',
    'Lead Generation': 'Text Post',
    'Employer Branding': 'Carousel',
    'Jobseeker Education': 'Carousel',
    'Recruitment Marketing': 'Text Post',
  };
  return map[goal];
}

function altFormat(base: ContentFormat): ContentFormat {
  const alts: Record<ContentFormat, ContentFormat> = {
    'Text Post': 'Carousel',
    Carousel: 'Infographic',
    Infographic: 'Short Video',
    'Short Video': 'Text Post',
  };
  return alts[base];
}

// ─── Service Context ─────────────────────────────────────────────────────────

type ServiceContext = {
  service: string;
  slug: string;
  keyBenefit: string;
  proofPoint: string;
  targetAudience: string;
  contentPillar: string;
  family: 'expansion' | 'staffing' | 'org' | 'talent' | 'jobseeker' | 'general';
};

function getServiceContext(topic: string): ServiceContext {
  const t = topic.toLowerCase();

  if (t.includes('eor') || t.includes('employer of record') || t.includes('entity') || (t.includes('expand') && (t.includes('sea') || t.includes('asia') || t.includes('region')))) {
    return { service: 'Employer of Record (EOR)', slug: 'eor', keyBenefit: 'expand into SEA markets in days without setting up a local entity', proofPoint: 'Elitez EOR covers Singapore, Malaysia, Thailand, Indonesia, Philippines, and Vietnam', targetAudience: 'C-Suite and expansion teams entering Southeast Asia', contentPillar: 'Regional Market', family: 'expansion' };
  }
  if (t.includes('payroll') || t.includes('cpf') || t.includes('epf') || t.includes('statutory') || t.includes('bpjs') || t.includes('sso')) {
    return { service: 'Payroll & HR Admin', slug: 'payroll', keyBenefit: 'process multi-country payroll accurately and compliantly across all SEA jurisdictions', proofPoint: 'Elitez processes payroll with full statutory compliance across Singapore, Malaysia, Thailand, Indonesia, Philippines, and Vietnam', targetAudience: 'Finance Managers, HR Admins, and Business Owners', contentPillar: 'HR Insights', family: 'org' };
  }
  if (t.includes('temp') || t.includes('contract staff') || t.includes('contract work') || t.includes('flexible work') || t.includes('seasonal staff') || t.includes('headcount flex')) {
    return { service: 'Temporary & Contract Staffing', slug: 'temp-staffing', keyBenefit: 'scale headcount up or down quickly with pre-screened candidates and no long-term commitment', proofPoint: 'Elitez deploys pre-screened contract workers across Singapore and the region', targetAudience: 'Operations Managers, HR Directors, and CFOs', contentPillar: 'Employer Solutions', family: 'staffing' };
  }
  if (t.includes('executive') || t.includes('c-suite') || t.includes('senior leader') || t.includes('leadership hire') || t.includes('ceo') || t.includes('cfo') || t.includes('coo') || t.includes('chro')) {
    return { service: 'Executive Search', slug: 'executive-search', keyBenefit: 'access passive senior candidates who are not visible on the open market', proofPoint: 'Elitez Executive Search has placed C-suite leaders across banking, technology, manufacturing, and professional services in Southeast Asia', targetAudience: 'CEOs, Board Members, Investors, and CHROs', contentPillar: 'Employer Solutions', family: 'talent' };
  }
  if (t.includes('hr outsourc') || t.includes('outsource hr') || t.includes('hr function') || t.includes('fractional hr') || t.includes('hr partner')) {
    return { service: 'HR Outsourcing', slug: 'hr-outsourcing', keyBenefit: 'run a professional HR function without building a full in-house team', proofPoint: 'Elitez serves as the outsourced HR function for businesses across Singapore and the region', targetAudience: 'SME Business Owners, Finance Directors, and COOs', contentPillar: 'Employer Solutions', family: 'org' };
  }
  if (t.includes('train') || t.includes('upskill') || t.includes('wsq') || t.includes('l&d') || t.includes('learning and development') || t.includes('workforce development') || t.includes('reskill')) {
    return { service: 'Training & Workforce Development', slug: 'training', keyBenefit: 'build measurable workforce capability with accredited programmes and WSQ-funded options', proofPoint: 'Elitez training programmes are delivered by experienced practitioners with real industry backgrounds', targetAudience: 'L&D Managers, HR Directors, and Business Owners', contentPillar: 'HR Insights', family: 'org' };
  }
  if (t.includes('job redesign') || t.includes('role redesign') || t.includes('workflow redesign') || t.includes('productivity') || t.includes('automation') || t.includes('government grant') || t.includes('jrplus')) {
    return { service: 'Job Redesign+', slug: 'job-redesign', keyBenefit: 'redesign roles for greater productivity and qualify for Singapore government co-funding', proofPoint: 'Elitez has helped Singapore companies implement Job Redesign+ and access government grants', targetAudience: 'HR Directors, Operations Leaders, and Business Owners in Singapore', contentPillar: 'HR Insights', family: 'org' };
  }
  if (t.includes('career') || t.includes('resume') || t.includes(' cv ') || t.includes('interview prep') || t.includes('job search') || t.includes('job seeker') || t.includes('career switch') || t.includes('fresh grad')) {
    return { service: 'Career Hub', slug: 'career-hub', keyBenefit: 'navigate the job market with expert guidance and access to quality employers across Southeast Asia', proofPoint: 'Elitez Career Hub has helped thousands of jobseekers across Singapore find meaningful roles', targetAudience: 'Fresh Graduates, Mid-Career Professionals, and Career Switchers', contentPillar: 'Jobseeker Support', family: 'jobseeker' };
  }
  if (t.includes('recruit') || t.includes('hiring') || t.includes('talent acqui') || t.includes('permanent hire') || t.includes('job post') || t.includes('candidate') || t.includes('screening')) {
    return { service: 'Permanent Recruitment', slug: 'permanent-recruitment', keyBenefit: 'find the right permanent hire first time with specialist recruiters who understand your market', proofPoint: 'Backed by 15 years of regional recruitment expertise across Singapore and Southeast Asia', targetAudience: 'HR Managers, Talent Acquisition Teams, and Business Owners', contentPillar: 'Employer Solutions', family: 'talent' };
  }
  return { service: 'Elitez HR Solutions', slug: 'general', keyBenefit: 'solve complex HR and workforce challenges with 15 years of regional expertise', proofPoint: 'Elitez has supported employers and jobseekers across Singapore, Malaysia, Thailand, Indonesia, Philippines, and Vietnam since 2009', targetAudience: 'HR Leaders and Business Owners across Southeast Asia', contentPillar: 'HR Insights', family: 'general' };
}

// ─── Service-Specific Angle Banks ────────────────────────────────────────────

function getServiceAngles(
  svc: ServiceContext,
  topic: string,
  audience: string,
  fmt: ContentFormat,
  pickCta: () => string
): ContentAngle[] {
  const { service, proofPoint } = svc;

  switch (svc.slug) {
    case 'eor':
      return [
        {
          id: generateId(),
          title: 'The Entity-First Fallacy',
          hookIdea: 'Most companies expanding into Southeast Asia assume they need to incorporate locally before hiring anyone. That assumption is costing them 3–6 months and significant legal fees — and there\'s a better sequence.',
          painPoint: 'Setting up a foreign entity in SEA takes months, requires local advisors, and forces capital commitment before market fit is proven — delaying operational teams and burning runway.',
          whyItWorks: `This challenges a deeply held assumption that expansion teams hold. When you reframe entity setup as optional — not mandatory — EOR becomes the obvious first step. ${proofPoint}.`,
          suggestedFormat: 'Text Post',
          ctaDirection: `"Expanding into [country] without wanting to incorporate first? That's exactly what EOR is for." ${pickCta()}`,
          visualIdea: 'Timeline comparison: "Traditional Route" (6 months, 6 steps, high cost) vs "EOR Route" (days, 2 steps, low commitment). Elitez brand colours. Clean and shareable.',
          audienceNote: `${audience} who've been through incorporation will recognise the pain. Those who haven't will see EOR as a revelation. Both groups respond.`,
          contentPillar: 'Regional Market',
          funnelStage: 'Awareness',
        },
        {
          id: generateId(),
          title: 'One Market at a Time Is Too Slow',
          hookIdea: 'While your team is setting up an entity in Thailand, your competitor\'s EOR-backed team is already operational in Thailand, Malaysia, and Vietnam. The speed gap is real.',
          painPoint: 'Sequential market entry (incorporate, then hire, then operate — one country at a time) means 12–18 months to cover three SEA markets, while parallel entry via EOR covers the same ground in a fraction of the time.',
          whyItWorks: 'Speed-to-market is a board-level concern for regional expansion teams. This angle makes the competitive cost of slow entry concrete — and positions Elitez as the enabler of a faster strategy.',
          suggestedFormat: 'Carousel',
          ctaDirection: `"How many SEA markets are you trying to enter this year? Let's talk through the fastest path." ${pickCta()}`,
          visualIdea: 'Side-by-side country maps: Sequential entry path (dotted, slow) vs EOR parallel entry path (solid, fast). Bold, strategic visual. Works as a standalone infographic.',
          audienceNote: `${audience} in expansion roles feel the pressure of speed. Frame this as enabling competitive advantage, not just cost savings.`,
          contentPillar: 'Regional Market',
          funnelStage: 'Consideration',
        },
        {
          id: generateId(),
          title: 'The Compliance Patchwork Across SEA',
          hookIdea: 'Employment law in Singapore is not the same as Malaysia. Malaysia is not Thailand. Each country has its own statutory contributions, contract requirements, and termination rules — and getting one wrong has real consequences.',
          painPoint: 'Multi-country employers face a patchwork of statutory obligations: CPF (Singapore), EPF and SOCSO (Malaysia), SSO (Thailand), BPJS (Indonesia) — each with different rates, deadlines, and formats. Non-compliance is both common and costly.',
          whyItWorks: 'Regional compliance complexity is Elitez\'s strongest differentiator. This angle demonstrates specific knowledge that generalist providers can\'t match, while the pain point is urgent for any company operating across borders.',
          suggestedFormat: 'Infographic',
          ctaDirection: `"Which country is giving your team the most compliance headache right now?" ${pickCta()}`,
          visualIdea: 'SEA map with one key statutory fact per country. CPF %, EPF %, SSO rates, contract note. Elitez Singapore anchor. Infographic — high save and share rate.',
          audienceNote: `${audience} managing multi-country teams will find this immediately practical. Even single-country companies will start thinking about what regional growth requires.`,
          contentPillar: 'Regional Market',
          funnelStage: 'Awareness',
        },
      ];

    case 'payroll':
      return [
        {
          id: generateId(),
          title: 'Payroll Errors Are Legal Risks, Not Just Inconveniences',
          hookIdea: 'Missing a CPF submission deadline in Singapore doesn\'t just inconvenience your payroll team. It triggers MOM scrutiny, late penalties, and a paper trail that follows your company.',
          painPoint: 'Payroll compliance errors — incorrect CPF contributions, late EPF filings, misclassified employment statuses — carry statutory penalties across every SEA jurisdiction, and the consequences compound with each month of non-correction.',
          whyItWorks: 'Fear of compliance failure is a primary motivator for finance and HR leaders. Naming specific statutory bodies (MOM, EPF board) makes the risk concrete rather than abstract, which is far more persuasive.',
          suggestedFormat: 'Text Post',
          ctaDirection: `"When was your last full payroll compliance audit? ${pickCta()}"`,
          visualIdea: 'Warning-tone graphic: red accent, official-looking compliance checklist. List of "what a payroll error costs" — fines, audit risk, employee trust. Professional, not alarmist.',
          audienceNote: `Finance Managers and HR Admins in ${audience} who own this risk will feel it immediately. Position Elitez as the safety net, not just a vendor.`,
          contentPillar: 'HR Insights',
          funnelStage: 'Awareness',
        },
        {
          id: generateId(),
          title: 'The Multi-Country Payroll Calculation Nobody Wants to Own',
          hookIdea: 'Running payroll in Singapore is manageable. Running payroll in Singapore, Malaysia, and Thailand simultaneously — with different rates, deadlines, and formats — is a full-time specialisation.',
          painPoint: 'Multi-country payroll requires up-to-date knowledge of each jurisdiction\'s statutory rates (which change), annual and monthly filing deadlines, currency handling, and country-specific payslip formats. Most in-house teams manage one market well and struggle with the rest.',
          whyItWorks: 'This positions multi-country payroll as a specialisation, not just a task — which naturally justifies specialist outsourcing. The specificity (deadlines, rates, formats) builds credibility immediately.',
          suggestedFormat: fmt,
          ctaDirection: `"How many countries is your payroll team managing right now? ${pickCta()}"`,
          visualIdea: 'Country comparison table: 4 SEA countries, each showing statutory contribution type, % rate, and monthly deadline. Clean, reference-quality infographic. High save rate.',
          audienceNote: `${audience} managing operations in multiple countries will immediately see their own situation in this. Use concrete country names, not vague "across the region" language.`,
          contentPillar: 'HR Insights',
          funnelStage: 'Consideration',
        },
        {
          id: generateId(),
          title: 'The Real Cost of Running Payroll In-House',
          hookIdea: 'In-house payroll looks cheaper than outsourcing — until you add the software licence, the staff hours, the annual compliance updates, and the cost of the one error you didn\'t catch in time.',
          painPoint: 'Companies calculate the direct cost of outsourcing payroll but rarely calculate the true cost of doing it in-house: payroll software subscriptions, HR staff hours per cycle, statutory update monitoring, error correction time, and the financial exposure of a compliance failure.',
          whyItWorks: 'Total cost of ownership is a framework that CFOs already use — applying it to payroll reframes outsourcing as the financially rational choice, not just the convenient one.',
          suggestedFormat: 'Carousel',
          ctaDirection: `"Have you done the real cost comparison? ${pickCta()}"`,
          visualIdea: 'Carousel: Slide 1 — "Is your in-house payroll actually cheaper?" Slides 2–5 — one hidden cost per slide, icon + short explanation. Final slide: Elitez Payroll as the alternative with CTA.',
          audienceNote: `CFOs and Finance Directors in ${audience} respond to financial framing. Give them a framework they can use to justify a decision they\'re already considering.`,
          contentPillar: 'Employer Solutions',
          funnelStage: 'Consideration',
        },
      ];

    case 'temp-staffing':
      return [
        {
          id: generateId(),
          title: 'Permanent Is Not Always the Smarter Hire',
          hookIdea: 'The companies spending the most on recruitment are often the ones hiring permanently for roles that only needed to exist for 6 months. That mismatch is expensive in both directions.',
          painPoint: 'Over-hiring permanent staff for project-based or seasonal work creates costly redundancies when demand normalises — severance costs, morale impact, and a restructuring that could have been avoided with a contract workforce from the start.',
          whyItWorks: 'This challenges a near-universal default (permanent = reliable) without being confrontational. It opens a conversation about workforce strategy that most companies haven\'t had explicitly.',
          suggestedFormat: 'Carousel',
          ctaDirection: `"What percentage of your current headcount is covering work that won't exist in 12 months? ${pickCta()}"`,
          visualIdea: 'Slide 1: "5 situations where contract staffing is the smarter call." Slides 2–6: one scenario each — project ramp, seasonal peak, skills gap, market test, budget uncertainty. Clean icons per slide.',
          audienceNote: `Operations and finance leaders in ${audience} will engage with this because it gives them a framework for a decision they currently make by gut feel.`,
          contentPillar: 'Employer Solutions',
          funnelStage: 'Awareness',
        },
        {
          id: generateId(),
          title: 'Deployed in Days, Not Weeks',
          hookIdea: 'When a project starts in three weeks, you don\'t have time for a six-week recruitment process. You need pre-screened people who are ready to start on day one — and a partner who already has them.',
          painPoint: 'Traditional permanent recruitment takes 4–8 weeks. Project-based and seasonal staffing needs arise faster than any permanent process can accommodate — leading to delayed project starts or rushed hiring decisions.',
          whyItWorks: 'Speed is concrete and measurable. For operations teams managing unpredictable resource needs, the ability to deploy in days versus weeks is a genuine competitive advantage that Elitez\'s pre-screened pool makes possible.',
          suggestedFormat: fmt,
          ctaDirection: `"How much project time did your team lose last quarter waiting for the right people? ${pickCta()}"`,
          visualIdea: 'Timeline graphic: Standard Recruitment (4–8 weeks, 6 steps) vs Elitez Contract Staffing (days, 2 steps — request and deploy). Bold, visual contrast. Simple and scannable.',
          audienceNote: `${audience} in operations roles have felt the pain of a delayed project start. Speak directly to that frustration — the solution sells itself once the problem is named.`,
          contentPillar: 'Employer Solutions',
          funnelStage: 'Consideration',
        },
        {
          id: generateId(),
          title: 'Building Your Flex Workforce Layer',
          hookIdea: 'The most operationally resilient companies don\'t staff purely for average demand. They maintain a permanent core and a contract layer that expands and contracts with the business.',
          painPoint: 'Companies locked into entirely permanent headcount structures struggle to respond to demand shifts, and face difficult, expensive restructuring when they need to adjust — a structural fragility that a flex layer prevents.',
          whyItWorks: 'Workforce resilience has become a strategic topic at CFO and COO level. This angle connects temp staffing to organisational strategy rather than just cost reduction — a more credible and interesting conversation for senior audiences.',
          suggestedFormat: 'Text Post',
          ctaDirection: `"What does your current permanent-to-contract ratio look like? ${pickCta()}"`,
          visualIdea: 'Two bar charts: "Fixed Workforce Only" (rigid, snaps under demand change) vs "Core + Flex" (stable core, elastic outer layer). Clean, conceptual. Elitez brand colours.',
          audienceNote: `${audience} who have been through a painful headcount restructure will find this framing resonant. Position flex staffing as prevention, not a sign of instability.`,
          contentPillar: 'Employer Solutions',
          funnelStage: 'Awareness',
        },
      ];

    case 'executive-search':
      return [
        {
          id: generateId(),
          title: 'The Best Leaders Are Not on Job Boards',
          hookIdea: 'The most capable senior leaders in Southeast Asia are already employed, performing well, and not browsing job postings. If your hiring strategy depends on inbound applications, you are competing for the second tier.',
          painPoint: 'Executive roles filled through public postings attract primarily active job seekers — a self-selected group that excludes high-performing passive candidates who are often the strongest fit for senior leadership positions.',
          whyItWorks: `This is a genuine insight that reframes how companies think about senior hiring. It positions Elitez Executive Search as the only route to a market that public recruitment cannot reach. ${proofPoint}.`,
          suggestedFormat: 'Text Post',
          ctaDirection: `"Your next senior leader is probably not looking for you right now — but we can find them. ${pickCta()}"`,
          visualIdea: 'Iceberg diagram: visible tip = "Active Job Seekers (posted roles)," large underwater mass = "Passive Senior Candidates (executive search)." Clean, professional. The visual makes the point instantly.',
          audienceNote: `${audience} who have run a senior search through public postings and been disappointed will recognise this immediately. The insight feels like inside knowledge.`,
          contentPillar: 'Employer Solutions',
          funnelStage: 'Awareness',
        },
        {
          id: generateId(),
          title: 'The Real Cost of a Senior Mis-Hire',
          hookIdea: 'A wrong hire at the team level is expensive. A wrong hire at the leadership level can set a company back 18 months in strategic momentum, team stability, and client confidence.',
          painPoint: 'Senior mis-hires cost far beyond the direct salary: strategic misdirection during the honeymoon period, team disruption, client relationships managed poorly, delayed growth initiatives, and the full cost of a second search.',
          whyItWorks: 'Fear-of-loss framing is highly effective for risk-aware C-suite audiences. Making the cost concrete and multi-dimensional justifies the investment in professional executive search without requiring a direct price comparison.',
          suggestedFormat: 'Carousel',
          ctaDirection: `"If a leadership mis-hire is not a risk you can afford, this is a conversation worth having. ${pickCta()}"`,
          visualIdea: 'Carousel: "The 5 real costs of an executive mis-hire." Each slide names one cost category (restart search, strategic disruption, team morale, client risk, time). Simple icon + 2-line explanation per slide.',
          audienceNote: `${audience} who have lived through a leadership mis-hire will engage strongly. Those who haven\'t will file this away — and remember it when the situation arises.`,
          contentPillar: 'Employer Solutions',
          funnelStage: 'Consideration',
        },
        {
          id: generateId(),
          title: 'When You Cannot Advertise the Role',
          hookIdea: 'Advertising for a senior leadership role publicly sends signals your organisation may not intend — to competitors, to the current leadership team, and to the market.',
          painPoint: 'Public job postings for executive roles can signal internal instability, planned restructuring, or leadership dissatisfaction — forcing premature conversations the company is not ready to have with stakeholders or current leaders.',
          whyItWorks: 'Confidentiality is a genuine, under-addressed pain point in senior hiring that most companies don\'t think about until it\'s caused a problem. Naming it positions Elitez as a discreet, professional partner with real-world sensitivity.',
          suggestedFormat: altFormat(fmt),
          ctaDirection: `"Some conversations start confidentially. Ours can too. ${pickCta()}"`,
          visualIdea: 'Understated, professional design. Dark navy background, minimal text, "Confidential" as a subtle design element. Elitez Executive Search branding. The visual itself communicates discretion.',
          audienceNote: `${audience} planning a succession, restructuring, or quiet leadership change will find this immediately relevant. Keep the tone matter-of-fact — not dramatic.`,
          contentPillar: 'Employer Solutions',
          funnelStage: 'Lead Generation',
        },
      ];

    case 'hr-outsourcing':
      return [
        {
          id: generateId(),
          title: 'The In-House HR Tipping Point',
          hookIdea: 'There is a stage every growing company reaches where the HR admin has outgrown the admin team, the compliance is beyond the HR generalist, and the cost of getting it wrong has become real. That\'s the tipping point.',
          painPoint: 'SMEs and mid-sized companies frequently wait until an HR problem — a compliance failure, a mishandled termination, a policy gap — forces a solution, rather than structuring HR proactively before the risk materialises.',
          whyItWorks: 'Framing outsourcing around a recognisable inflection point makes it feel timely rather than premature. Decision-makers who are at or near this point will self-identify — creating a naturally qualified inbound audience.',
          suggestedFormat: 'Text Post',
          ctaDirection: `"Are you at the tipping point? ${pickCta()}"`,
          visualIdea: 'Growth curve with a marked "tipping point" — before (manageable, in-house) vs after (complex, requires specialist). Elitez positioned as the structured path beyond the tipping point.',
          audienceNote: `${audience} who are already feeling the strain of under-resourced HR will feel seen by this post. Lead with empathy — they\'re already aware of the problem, they just need permission to address it.`,
          contentPillar: 'Employer Solutions',
          funnelStage: 'Awareness',
        },
        {
          id: generateId(),
          title: 'HR Expertise Without the Full-Time Headcount',
          hookIdea: 'Most growing SMEs cannot justify the cost of a qualified HR Director. But they still need performance management frameworks, employment law compliance, hiring processes, and employee relations handled correctly.',
          painPoint: 'The cost of a qualified HR Director in Singapore represents a significant commitment for an SME — and yet under-investing in HR creates compounding legal, operational, and cultural risks that cost more to resolve than to prevent.',
          whyItWorks: 'This names a dilemma that almost every SME owner recognises. Positioning HR outsourcing as "fractional HR Director" makes the concept concrete and the value immediately clear — expertise at a fraction of the full-time cost.',
          suggestedFormat: 'Carousel',
          ctaDirection: `"What would your business look like with a senior HR partner on call? ${pickCta()}"`,
          visualIdea: 'Two-column card: "What your business needs from HR" (8 functions listed) vs "What most SMEs currently have" (3–4 of them, partially covered). Elitez HR Outsourcing fills the gap.',
          audienceNote: `Business owners in ${audience} are already aware they have an HR gap — this post gives them a name for the solution. Avoid being preachy; lead with the possibility, not the problem.`,
          contentPillar: 'Employer Solutions',
          funnelStage: 'Consideration',
        },
        {
          id: generateId(),
          title: 'Outsourcing HR Is Not Losing Control',
          hookIdea: 'The most common reason companies hesitate on HR outsourcing is fear of losing control over their people operations. It\'s worth addressing that directly — because the fear is understandable but largely unfounded.',
          painPoint: 'Business owners conflate outsourcing HR execution with surrendering HR decision-making authority — when in practice, outsourcing adds capability and frees internal leadership to make better, better-informed people decisions.',
          whyItWorks: 'Tackling the primary objection head-on builds trust faster than any benefit-focused message. This angle shows Elitez understands the concern, reframes it accurately, and earns credibility by not avoiding the hard question.',
          suggestedFormat: fmt,
          ctaDirection: `"Happy to walk through exactly how the model works and what stays in your hands. ${pickCta()}"`,
          visualIdea: 'Two-column graphic: "What you think you lose" (struck through list) vs "What actually changes" (additions, not subtractions). Calm, professional colour palette. Reassuring rather than promotional.',
          audienceNote: `${audience} who have previously rejected HR outsourcing need this reframe. Tone should be a trusted peer addressing a misunderstanding — not a vendor trying to overcome an objection.`,
          contentPillar: 'Employer Solutions',
          funnelStage: 'Consideration',
        },
      ];

    case 'training':
      return [
        {
          id: generateId(),
          title: 'The Singapore Training Grant Most Companies Miss',
          hookIdea: 'If your Singapore company is running training programmes without tapping government funding, you are covering costs that could be substantially subsidised. Here is what is available and how to qualify.',
          painPoint: 'Many Singapore companies are unaware of the full scope of available training grants — SkillsFuture Enterprise Credit, WSQ funding, and sector-specific schemes — or find the application complexity a barrier to pursuing them.',
          whyItWorks: 'Government funding is a direct financial motivator with no downside for the reader. This angle positions Elitez as the guide to both training content and funding access — a much stronger value proposition than training alone.',
          suggestedFormat: 'Carousel',
          ctaDirection: `"Want to know which grants your company is eligible for? ${pickCta()}"`,
          visualIdea: 'Carousel: Slide 1 — "Singapore Training Grants: What\'s available." Slides 2–4: one grant scheme per slide — name, eligible companies, funding amount, how to apply. Final slide: Elitez as your accredited training partner.',
          audienceNote: `${audience} managing training budgets will immediately calculate the financial impact. This is a natural lead-generation topic because the conversation requires specific eligibility assessment.`,
          contentPillar: 'HR Insights',
          funnelStage: 'Lead Generation',
        },
        {
          id: generateId(),
          title: 'Why Training Programmes Do Not Change Behaviour',
          hookIdea: 'Most companies spend meaningful budgets on training every year. Much of it does not change how people actually work. Here\'s the structural reason — and what to do differently.',
          painPoint: 'Training programmes frequently fail to produce lasting behaviour change because they focus on knowledge transfer (knowing what to do) without building the conditions for application (motivation, practice opportunity, and management reinforcement).',
          whyItWorks: 'This is a credibility-building angle that demonstrates expertise beyond course delivery. L&D professionals will find it refreshing and share it with peers — extending organic reach while positioning Elitez as an outcome-focused partner.',
          suggestedFormat: 'Text Post',
          ctaDirection: `"Happy to share how we approach behaviour change differently. ${pickCta()}"`,
          visualIdea: 'Training transfer funnel: "Knowledge Input" at the top, "Behaviour Change" at the bottom — with labels showing where drop-off happens and why. Educational, not self-promotional.',
          audienceNote: `L&D Managers in ${audience} who have faced questions about training ROI will feel vindicated. Give them language to explain why training hasn\'t worked — and a better model.`,
          contentPillar: 'HR Insights',
          funnelStage: 'Awareness',
        },
        {
          id: generateId(),
          title: 'The Skills Gap You Are Not Measuring',
          hookIdea: 'Most organisations know they have a skills gap. Very few have measured it. The difference between guessing and knowing determines whether your training budget delivers ROI or gets spent on the wrong things.',
          painPoint: 'Training budgets are frequently allocated based on historical patterns or manager preferences rather than a structured skills gap assessment — resulting in programmes that miss the actual capability needs of the business.',
          whyItWorks: 'Measurement and ROI are the primary concerns of L&D leaders who have to justify their budgets. This angle positions Elitez as a structured, evidence-led partner rather than a course catalogue — a meaningful differentiator.',
          suggestedFormat: fmt,
          ctaDirection: `"What capability does your team need most this year — and how do you know? ${pickCta()}"`,
          visualIdea: 'Gap analysis graphic: Left bar = "Skills Required for Business Goals" vs Right bar = "Current Team Capability" — visible gap in the middle. Elitez Training as the bridge. Clear and data-forward.',
          audienceNote: `${audience} who are accountable for training ROI will find this immediately actionable. The measurement framing separates strategic L&D from tactical course booking.`,
          contentPillar: 'HR Insights',
          funnelStage: 'Awareness',
        },
      ];

    case 'job-redesign':
      return [
        {
          id: generateId(),
          title: 'How to Access Job Redesign+ Government Funding',
          hookIdea: 'Singapore companies can receive government co-funding to redesign roles and improve workforce productivity. Most companies either don\'t know it exists or find the process too complex to start.',
          painPoint: 'The Job Redesign+ programme and related government grants require specific implementation methodology and documentation that most in-house HR teams are not equipped to produce — meaning eligible companies routinely miss out.',
          whyItWorks: 'Government co-funding converts an HR improvement initiative into a financial opportunity. Elitez as the specialist who knows how to unlock it is a far stronger value proposition than "we help you redesign jobs."',
          suggestedFormat: 'Carousel',
          ctaDirection: `"Want to know if your company qualifies? ${pickCta()}"`,
          visualIdea: 'Step-by-step carousel: Slide 1 — "Job Redesign+ Funding: What Singapore businesses can access." Slides 2–4: eligibility, what it covers, how to apply. Final: Elitez as your implementation partner.',
          audienceNote: `Singapore-based ${audience} respond strongly to government grant content. The practical focus on eligibility removes the "too complicated to pursue" barrier.`,
          contentPillar: 'HR Insights',
          funnelStage: 'Lead Generation',
        },
        {
          id: generateId(),
          title: '3 Signs Your Job Descriptions Are Holding Teams Back',
          hookIdea: 'When was the last time your job descriptions were properly reviewed? If the answer involves a year or a previous hire cycle, there is likely a growing gap between what is documented and what the role actually requires.',
          painPoint: 'Outdated job descriptions create misaligned expectations during hiring, undermine performance management conversations, create confusion about role scope, and leave companies exposed when roles evolve without formal documentation.',
          whyItWorks: 'Job descriptions are something every organisation has and few review systematically. This surfaces a quiet, compounding problem that most HR leaders haven\'t formally addressed — creating an \'aha\' moment that opens a consulting conversation.',
          suggestedFormat: 'Text Post',
          ctaDirection: `"The last time you reviewed your job descriptions is a useful diagnostic. ${pickCta()}"`,
          visualIdea: 'Three clear callouts: each with a symptom, a consequence, and a fix direction. Scannable format, professional design. Works well as a save-and-share reference post.',
          audienceNote: `HR Directors and Operations Managers in ${audience} will find this immediately recognisable. Avoid making them feel exposed — the tone should be diagnostic and helpful.`,
          contentPillar: 'HR Insights',
          funnelStage: 'Awareness',
        },
        {
          id: generateId(),
          title: 'Technology Changed the Job — Did the Job Description Change Too?',
          hookIdea: 'Many companies implement new tools, automation, or systems — and then continue to hire and manage against job descriptions written before those changes. The disconnect compounds over time.',
          painPoint: 'When automation or digital tools change what a role actually involves, but the job description (and its KPIs, hiring criteria, and performance framework) remains unchanged, teams experience confusion, duplication, and productivity leakage.',
          whyItWorks: 'This connects two board-level topics — digital transformation and workforce productivity — through the practical lens of job design. It makes Job Redesign+ feel strategic rather than administrative.',
          suggestedFormat: fmt,
          ctaDirection: `"If your team is using new tools but producing old results, job redesign is worth exploring. ${pickCta()}"`,
          visualIdea: 'Before/after role structure: Old role (tasks mixed, some now automated, others underutilised) vs Redesigned role (clear task allocation, human work optimised around technology). Process-diagram style.',
          audienceNote: `${audience} who are mid-way through digital transformation or automation projects will find this immediately applicable. Frame it as an enabler of their existing initiatives.`,
          contentPillar: 'HR Insights',
          funnelStage: 'Consideration',
        },
      ];

    case 'career-hub':
      return [
        {
          id: generateId(),
          title: 'Your Resume Has 6 Seconds — Here\'s How to Use Them',
          hookIdea: 'Most resumes are filtered out in under 10 seconds. Not because the candidate is unqualified — because the resume fails to make a clear case for fit in the opening section, which is all most reviewers read first.',
          painPoint: 'Jobseekers spend hours on resume formatting and design while neglecting the most critical element: a clear, role-specific opening that tells the reviewer immediately why this candidate is worth reading further.',
          whyItWorks: 'This speaks to a universal frustration: strong candidates who get no responses. Diagnosing a specific, fixable problem (the opening summary) makes the advice actionable rather than generic — and drives saves and shares.',
          suggestedFormat: 'Carousel',
          ctaDirection: `"Want a review of your current resume opening? ${pickCta()}"`,
          visualIdea: 'Side-by-side resume openings: "Generic" (struck through, red) vs "Specific & Role-Matched" (ticked, green). Easy to read on mobile. Immediate visual contrast.',
          audienceNote: `${audience} who are actively applying will find this immediately useful. Frame supportively — the goal is to help, not to judge their existing resume.`,
          contentPillar: 'Jobseeker Support',
          funnelStage: 'Awareness',
        },
        {
          id: generateId(),
          title: 'How to Answer "Tell Me About Yourself" Like You Mean It',
          hookIdea: '"Tell me about yourself" is the most predictable interview question — and the one most candidates handle worst. Here is a framework that actually works, from someone who\'s sat on both sides of the table.',
          painPoint: 'Candidates either ramble through their full work history or deliver a generic summary that adds nothing — when the interviewer is actually looking for a concise, confident narrative that sets the frame for everything that follows.',
          whyItWorks: 'Evergreen interview content consistently earns the highest engagement in the jobseeker segment. A practical framework positions Elitez Career Hub as the practical expert, not just a job board.',
          suggestedFormat: 'Text Post',
          ctaDirection: `"Drop your current answer in the comments and we\'ll give you one piece of feedback. ${pickCta()}"`,
          visualIdea: 'Three-part framework graphic: [Past: What you\'ve built] → [Present: What you bring] → [Future: What you\'re looking for]. One example line per section. Clean, save-worthy format.',
          audienceNote: `${audience} at any career stage benefit from this. Especially strong for fresh graduates and career switchers who have less experience structuring their narrative.`,
          contentPillar: 'Jobseeker Support',
          funnelStage: 'Awareness',
        },
        {
          id: generateId(),
          title: 'Career Switching After 30 — What Nobody Tells You',
          hookIdea: 'Switching careers at 30, 35, or 40 is not a sign of failure. For most people it\'s the result of knowing yourself well enough to understand what actually fits. The challenge is navigating the practical steps — not justifying the decision.',
          painPoint: 'Mid-career professionals considering a switch face real uncertainty: which skills are transferable, how to position the change to hiring managers, whether to accept a salary step-down, and how long the transition realistically takes.',
          whyItWorks: 'This topic has high emotional resonance for a large, underserved segment. The honest, warm tone builds trust with an audience that is often overlooked by career content — and positions Elitez Career Hub as the empathetic specialist.',
          suggestedFormat: fmt,
          ctaDirection: `"If you\'re considering a switch and not sure where to start — that\'s exactly the conversation Career Hub exists for. ${pickCta()}"`,
          visualIdea: 'Journey map of a career switch: key milestones, common fears at each stage, and what actually helps. Warm, encouraging tone. Authentic rather than stock-photo corporate.',
          audienceNote: `${audience} considering a switch need reassurance before tactics. Lead with empathy. The emotional connection drives comments and shares far more than a tips list.`,
          contentPillar: 'Jobseeker Support',
          funnelStage: 'Awareness',
        },
      ];

    case 'permanent-recruitment':
      return [
        {
          id: generateId(),
          title: 'The True Cost of a Bad Hire',
          hookIdea: 'The salary is the visible cost of a hire. The real cost of hiring the wrong person — measured in management time, team disruption, client impact, and a second search — is typically two to three times that.',
          painPoint: 'Hiring managers focus on direct costs (salary, recruiter fee) while underestimating the indirect costs of a mis-hire: lost productivity during a full probation period, management hours spent managing out, team morale effects, and the full cost of restarting the process.',
          whyItWorks: 'Total cost of a bad hire is an insight every hiring manager has heard but rarely quantified. Breaking down the components makes it concrete — and creates a strong justification for investing in quality recruitment.',
          suggestedFormat: 'Carousel',
          ctaDirection: `"The question is not whether professional recruitment is worth the investment. It\'s what a mis-hire would cost. ${pickCta()}"`,
          visualIdea: 'Carousel: Slide 1 — "The true cost of a bad hire." Slides 2–5 — one cost component per slide (direct: salary/fee; hidden: productivity loss, management time, team disruption, restart cost). Final: Elitez replacement guarantee.',
          audienceNote: `${audience} who have been through a mis-hire will nod along. Those who haven\'t will think differently about their next hire. Both responses create engagement.`,
          contentPillar: 'Employer Solutions',
          funnelStage: 'Awareness',
        },
        {
          id: generateId(),
          title: 'You Are Losing Candidates Before They Apply',
          hookIdea: 'The strongest candidates have options. They evaluate your job posting the same way you evaluate a resume — quickly, critically, and with other options on the table. If your posting doesn\'t answer "what\'s in it for me?" in the first paragraph, they move on.',
          painPoint: 'Most job descriptions are written from the company\'s perspective (what we need, what you must have) rather than the candidate\'s perspective (what you\'ll do, learn, and gain) — resulting in high drop-off from the candidates who have the most choices.',
          whyItWorks: 'Reframing low applicant quality as a solvable communication problem is both practical and empowering. It gives hiring managers an immediate action to take — and positions Elitez as a partner who understands the full talent pipeline.',
          suggestedFormat: 'Text Post',
          ctaDirection: `"When was the last time you read your own job posting as if you were the candidate? ${pickCta()}"`,
          visualIdea: 'Before/after job posting comparison. Left: standard company-centric posting (grey, generic). Right: candidate-centric, outcome-focused version (clear, compelling). The visual contrast makes the point without much text.',
          audienceNote: `HR and Talent Acquisition professionals in ${audience} who own job posting quality will find this immediately actionable. They can apply it today — which is exactly the kind of trust-building that converts.`,
          contentPillar: 'Employer Solutions',
          funnelStage: 'Awareness',
        },
        {
          id: generateId(),
          title: 'Hiring Across SEA Is Not the Same as Hiring in One Market',
          hookIdea: 'Salary expectations in Singapore are not the same as Malaysia. Notice periods, candidate availability, and hiring timelines differ country by country. Applying a single approach across Southeast Asia produces predictably inconsistent results.',
          painPoint: 'Companies expanding regional teams often apply domestic hiring frameworks across SEA markets, resulting in misaligned offers, extended time-to-hire, and missed candidates who chose employers with better local market knowledge.',
          whyItWorks: `Regional hiring nuance is Elitez\'s core differentiator from generic job boards and overseas recruitment firms. This angle demonstrates specific knowledge while surfacing an operational gap — positioning Elitez as the regional specialist. ${proofPoint}.`,
          suggestedFormat: fmt,
          ctaDirection: `"Which SEA market is giving your hiring team the most difficulty right now? ${pickCta()}"`,
          visualIdea: 'Country comparison card: 3 key hiring variables per country — salary benchmark range, typical notice period, candidate market note. Reference-quality, save-worthy content.',
          audienceNote: `${audience} managing regional hiring will find this immediately practical. Single-country companies will find it useful when regional expansion becomes relevant.`,
          contentPillar: 'Regional Market',
          funnelStage: 'Consideration',
        },
      ];

    default:
      return [];
  }
}

// ─── Universal Angles ────────────────────────────────────────────────────────

function getUniversalAngles(
  svc: ServiceContext,
  topic: string,
  audience: string,
  goal: ContentGoal,
  platform: Platform,
  fmt: ContentFormat,
  pickCta: () => string
): ContentAngle[] {
  return [
    {
      id: generateId(),
      title: 'The Southeast Asia Nuance Nobody Talks About',
      hookIdea: `What works in Singapore does not always work in Malaysia. What works in Malaysia does not always work in Thailand. For ${audience} operating across borders, that gap is where the problems start.`,
      painPoint: `Companies applying domestic HR frameworks across SEA markets miss country-specific compliance, cultural, and operational differences that only practitioners with on-the-ground experience understand instinctively.`,
      whyItWorks: `Regional depth is Elitez's primary differentiator. This angle showcases expertise that generalist providers cannot match while addressing a real operational gap that resonates with any cross-border business. ${svc.proofPoint}.`,
      suggestedFormat: 'Infographic',
      ctaDirection: `"Which SEA country is creating the most operational complexity for your team right now? ${pickCta()}"`,
      visualIdea: `SEA map with one country-specific insight per location, relevant to ${topic}. Elitez Singapore anchor. Infographic format — shareable standalone content.`,
      audienceNote: `${audience} with multi-country operations will engage immediately. Single-country companies will find it useful as they think about regional growth.`,
      contentPillar: 'Regional Market',
      funnelStage: 'Awareness',
    },
    {
      id: generateId(),
      title: 'The Honest Practitioner Perspective',
      hookIdea: `After 15 years of working with organisations across Southeast Asia on ${topic}, here's what we've actually observed — not the version that appears in the brochures.`,
      painPoint: `Business owners and HR leaders are surrounded by polished, optimistic content from service providers. Genuine, unvarnished insight from practitioners is rare — and far more trusted when it appears.`,
      whyItWorks: `Authenticity cuts through in professional content. An honest "here's what we've seen" voice earns more trust than a conventional marketing post — especially from a company with 15 years of real evidence to draw from.`,
      suggestedFormat: platform === 'LinkedIn' ? 'Text Post' : altFormat(fmt),
      ctaDirection: `"Agree or have a different experience? Drop a comment — genuine perspectives welcome. ${pickCta()}"`,
      visualIdea: `Simple, typography-led design. A single honest quote as the hero. Elitez wordmark, plain background. No stock photos. The visual should feel as candid as the text.`,
      audienceNote: `${audience} who are sceptical of vendor marketing will find this refreshing. The "15 years" frame establishes earned authority rather than claimed superiority.`,
      contentPillar: 'HR Insights',
      funnelStage: 'Awareness',
    },
    {
      id: generateId(),
      title: 'The Practical Framework',
      hookIdea: `A clear, usable framework for handling ${topic} — the kind that takes 10 minutes to read and saves weeks of figuring it out the hard way.`,
      painPoint: `${audience} dealing with ${topic} often rely on ad hoc decisions, peer advice, or generic guidelines that weren't designed for their specific context — a structural approach would prevent most of the common mistakes.`,
      whyItWorks: `Frameworks earn the highest save and share rates on ${platform} because they feel immediately useful and reference-worthy. This positions Elitez as a generous expert — which is the kind of trust that converts to client relationships.`,
      suggestedFormat: 'Carousel',
      ctaDirection: `"Save this for your next ${topic} review and share it with someone who's navigating this. ${pickCta()}"`,
      visualIdea: `Carousel: Bold title slide — "The [Topic] Framework." Steps 2–6: one stage per slide, consistent icon + title + 2-line explanation. Final slide: Elitez logo, website, soft CTA.`,
      audienceNote: `${audience} are busy people. A framework that promises to save time will earn attention faster than thought leadership. The structure itself signals efficiency.`,
      contentPillar: 'HR Insights',
      funnelStage: 'Consideration',
    },
    {
      id: generateId(),
      title: 'The Common Misconception',
      hookIdea: `The thing most ${audience} believe about ${topic} — and the reason it keeps costing them more than it should.`,
      painPoint: `Pervasive misconceptions about HR and workforce practices lead organisations to make decisions based on outdated assumptions or inherited conventions rather than current best practice.`,
      whyItWorks: `Contrarian angles consistently generate strong engagement on ${platform} because they trigger curiosity. The "correction" positions Elitez as the trusted practitioner who sees what others miss — without being preachy or patronising.`,
      suggestedFormat: platform === 'LinkedIn' ? 'Text Post' : 'Carousel',
      ctaDirection: `"What's your experience — does this pattern sound familiar? ${pickCta()}"`,
      visualIdea: `Bold typography: "COMMON BELIEF:" (with a strikethrough) vs "WHAT ACTUALLY HAPPENS:" (highlighted in brand accent). High-contrast, shareable, platform-agnostic.`,
      audienceNote: `Open with "Many companies believe..." rather than "Most companies get this wrong" — the former invites people into the conversation; the latter puts them on the defensive.`,
      contentPillar: 'HR Insights',
      funnelStage: 'Awareness',
    },
    {
      id: generateId(),
      title: 'The Question That Starts the Right Conversation',
      hookIdea: `A genuine question for ${audience}: when did your organisation last formally review how you handle ${topic}?`,
      painPoint: `Most organisations set up their approach to ${topic} once and never revisit it systematically — the review that would surface the gaps and risks never gets prioritised until a problem forces it.`,
      whyItWorks: `Questions in the hook reliably increase comment rates. Every response Elitez gives reinforces expertise while extending organic reach. It\'s a lead-generation mechanism that works as a conversation rather than a pitch.`,
      suggestedFormat: 'Text Post',
      ctaDirection: `"Tell us in the comments — we read and respond to every one."`,
      visualIdea: `Bold question as hero text. Minimal design — Elitez branding understated in the corner. Works as a text-only post on LinkedIn; sometimes more personal without a graphic.`,
      audienceNote: `Ask for a timeframe, a number, or a specific experience rather than a yes/no. The more specific the question, the richer the responses — and the higher-quality the inbound leads.`,
      contentPillar: svc.contentPillar,
      funnelStage: 'Lead Generation',
    },
  ];
}

// ─── Generate Angles ─────────────────────────────────────────────────────────

export async function generateAngles(form: IdeaFormData): Promise<ContentAngle[]> {
  await delay(2000);
  const { topic, audience, goal, platform } = form;
  const svc = getServiceContext(topic);
  const bb = getBrandBrainOverrides();
  const fmt = pickFormat(goal, platform);
  const pickCta = () => rand(bb.ctaTemplates);

  const serviceSpecific = getServiceAngles(svc, topic, audience, fmt, pickCta);
  const universal = getUniversalAngles(svc, topic, audience, goal, platform, fmt, pickCta);

  const shuffledService = [...serviceSpecific].sort(() => Math.random() - 0.5).slice(0, 3);
  const shuffledUniversal = [...universal].sort(() => Math.random() - 0.5).slice(0, 3);

  return [...shuffledService, ...shuffledUniversal]
    .sort(() => Math.random() - 0.5)
    .slice(0, 5 + Math.floor(Math.random() * 2));
}

// ─── Generate Draft Versions ──────────────────────────────────────────────────

export async function generateDraftVersions(
  angle: ContentAngle,
  form: IdeaFormData
): Promise<DraftVersions> {
  await delay(2500);

  const { topic, audience, goal, tone } = form;
  const svc = getServiceContext(topic);
  const bb = getBrandBrainOverrides();
  const proofPoint = rand(bb.proofPoints);
  const ctaTemplate = rand(bb.ctaTemplates);

  // Determine content approach by service family
  const isJobseeker = svc.family === 'jobseeker';
  const isExpansion = svc.family === 'expansion';
  const isTalent = svc.family === 'talent';

  // ── Professional: Long-form LinkedIn thought leadership ───────────────────
  const professional: PostDraft = {
    hook: isJobseeker
      ? `${angle.title.replace(/['"]/g, '')} — here is what most advice on this topic gets wrong.`
      : isTalent
      ? `The organisations that get ${topic} right share one thing in common. It is not budget.`
      : `Most ${audience} I speak with are solving ${topic} the hard way. There is a faster, more structured path.`,

    caption: isJobseeker
      ? `Career advice is abundant. Useful career advice — specific to your situation, grounded in how the market actually works — is harder to find.

Here is what 15 years of working with jobseekers across Southeast Asia has taught us:

→ Most candidates lose opportunities in the first 30 seconds of a resume review — not because they are underqualified, but because their opening does not match what the reviewer is looking for
→ Interview performance is a trainable skill — not a fixed trait. The candidates who prepare specifically (not generally) consistently outperform those who rely on experience alone
→ The job search process rewards persistence and system, not just talent. Structure your search the way you would manage a project

At Elitez Career Hub, we work with fresh graduates, mid-career professionals, and career switchers to bridge the gap between where they are and where they want to go.

If ${topic} is something you are working through right now, a conversation costs nothing.`
      : isExpansion
      ? `The standard advice for companies entering Southeast Asia goes: incorporate locally, hire locally, operate locally. That is the slow path — and for companies that want speed, there is a better sequence.

What the fastest-moving regional businesses actually do:

→ Deploy via Employer of Record first — operational in days, not months
→ Test market conditions with real headcount before committing to entity costs
→ Build compliance and statutory infrastructure through a specialist, not an internal team starting from scratch
→ Convert to a permanent local entity when the business case is proven

${svc.proofPoint}.

The organisations winning in Southeast Asia are not the ones with the largest legal budgets. They are the ones who move decisively — and structure their expansion to reduce irreversible commitments until the model is proven.

If regional expansion is on your agenda this year, the entity-first approach may be slowing you down.`
      : `After 15 years of working with organisations across Singapore and Southeast Asia, one pattern has become consistent: companies that treat ${topic} as a tactical problem consistently underperform those that treat it as a strategic one.

Here is what separates the two:

→ Strategic organisations partner with specialists who bring regional depth — not just transactional throughput
→ They build compliance and operational infrastructure before they need it, not in response to a problem
→ They measure the true cost of inaction — not just the direct cost of action

${svc.proofPoint}.

The organisations that move most effectively in this area are not the ones with the largest HR budgets. They are the ones who recognise what they do not know — and find the right partner at the right stage.

If ${topic} is on your agenda this year, I would welcome a conversation about what is working on the ground right now.`,

    cta: ctaTemplate,

    hashtags: isJobseeker
      ? ['#CareerAdvice', '#JobSearch', '#ElitezGroup', '#Singapore', '#CareerHub', '#JobSeekers', '#CareerTips']
      : ['#HRStrategy', '#SoutheastAsia', '#ElitezGroup', `#${svc.slug.replace(/-/g, '')}`, '#RegionalHR', '#HRLeadership', '#SEABusiness'],

    visualDirection: isJobseeker
      ? `Warm, professional design. A single standout quote from the post body as the hero element. Elitez Career Hub branding. Approachable — not corporate. LinkedIn portrait dimensions (1200×627px).`
      : `Thought leadership graphic: clean white background, Elitez brand blue accent. A single bold insight from the post in large type. Elitez logo bottom right. LinkedIn landscape dimensions (1200×627px).`,
  };

  // ── Punchy: Short, bold, scroll-stopping ─────────────────────────────────
  const punchy: PostDraft = {
    hook: isJobseeker
      ? `You have sent 40 applications. Here is why you are not hearing back. ↓`
      : isExpansion
      ? `6 markets. No local entities. Day 1 compliance. Here is how. ↓`
      : isTalent
      ? `Your next senior hire is not looking for you. They are employed, performing well, and not on any job board. ↓`
      : `${topic} is more complex than it looks. Here is what 500+ companies taught us. ↓`,

    caption: isJobseeker
      ? `${audience} — this one is for you.

Most job searches stall not because of skills.

They stall because of:

⚡ A resume that does not match what the reviewer is scanning for
⚡ Interview preparation that is too general to be useful
⚡ A job search approach that relies on luck instead of system

Elitez Career Hub has helped thousands of jobseekers across Singapore get this right.

The process is not complicated — it just needs to be structured.`
      : isExpansion
      ? `The fastest way into Southeast Asia is not incorporation.

It is EOR — Employer of Record.

⚡ Deploy a team in days, not months
⚡ Full compliance from day one — no entity required
⚡ Test the market before committing to a permanent structure
⚡ Cover Singapore, Malaysia, Thailand, Indonesia, Philippines, Vietnam

${svc.proofPoint}.

Expand smarter.`
      : isTalent
      ? `You cannot post your way to a great leadership hire.

The best senior candidates:

⚡ Are not actively looking
⚡ Do not browse job boards
⚡ Are evaluating companies on reputation, not just role
⚡ Require a confidential, relationship-based approach

That is what executive search is for.

Elitez has placed senior leaders across banking, technology, manufacturing, and professional services in Southeast Asia.`
      : `${audience} — here is what most do not get right about ${topic}.

It is not the process. It is the structure.

⚡ Most organisations set this up once and never review it
⚡ The compliance landscape in SEA changes faster than internal teams can track
⚡ The real cost only surfaces when something goes wrong

Elitez has been solving this since 2009.
15 years. 6 countries. Employers and jobseekers both.

We handle the complexity.
You focus on growth.`,

    cta: isJobseeker
      ? `Follow Elitez Career Hub for weekly job search advice. Connect with us if you want to talk through your specific situation.`
      : `Follow Elitez for weekly HR insights. DM us if you want to talk specifics.`,

    hashtags: isJobseeker
      ? ['#JobSearch', '#CareerHub', '#ElitezGroup', '#Singapore', '#CareerAdvice']
      : [`#${svc.slug.replace(/-/g, '')}`, '#ElitezGroup', '#HRSingapore', '#SEA', '#HRTips'],

    visualDirection: `Bold, high-contrast design. Dark navy background (#0F172A), white headline text, Elitez indigo accent (#4F46E5). Key stat or statement as hero text. No stock photos. Square format (1080×1080px).`,
  };

  // ── Educational: Structured guide, carousel-ready ─────────────────────────
  const educational: PostDraft = {
    hook: isJobseeker
      ? `Your complete guide to ${topic} — practical steps, no filler. Save this. 🔖`
      : `A plain-language guide to ${topic} in Southeast Asia. Save this for your team. 🔖`,

    caption: isJobseeker
      ? `Understanding ${topic} should not require a specialist to interpret it.

Here is what ${audience} need to know:

━━━━━━━━━━━━━━━━━
📌 THE REAL CHALLENGE
${topic} is harder than it looks — not because the individual steps are complex, but because most people approach it without a clear structure.
━━━━━━━━━━━━━━━━━
📌 THE 4 THINGS THAT ACTUALLY MATTER
1️⃣ Your opening — the first 10 seconds of any application or interaction determine most of what follows
2️⃣ Your positioning — what makes you the right candidate for this specific role, not just a qualified one
3️⃣ Your preparation — specific beats general every time in interviews and networking
4️⃣ Your consistency — the candidates who succeed treat the search like a structured project, not a series of one-off attempts
━━━━━━━━━━━━━━━━━
📌 HOW ELITEZ CAREER HUB HELPS
We work with fresh graduates, mid-career professionals, and career switchers to build the skills and strategy that get results — not just motivation and generic tips.
━━━━━━━━━━━━━━━━━
Share this with someone who needs it. Questions? Drop them below.`
      : `Understanding ${topic} should not require a legal degree or a decade in HR.

Here is what ${audience} need to know:

━━━━━━━━━━━━━━━━━
📌 WHAT IT ACTUALLY INVOLVES
${topic} is how organisations manage [this function] in a compliant, scalable way — particularly important in Southeast Asia, where regulatory requirements vary significantly by country.
━━━━━━━━━━━━━━━━━
📌 WHY IT MATTERS
Companies that get ${topic} right reduce operational risk, control costs more effectively, and free their internal teams to focus on higher-value work. Companies that do not tend to discover the problem at the worst possible moment.
━━━━━━━━━━━━━━━━━
📌 A PRACTICAL APPROACH
1️⃣ Audit your current setup — where are the gaps and risks?
2️⃣ Map the regulatory requirements — which markets and jurisdictions apply?
3️⃣ Partner with a regional specialist — internal capability has real limits
4️⃣ Implement with a clear timeline and compliance checklist
━━━━━━━━━━━━━━━━━
📌 HOW ELITEZ HELPS
${svc.proofPoint}. We have supported businesses at every stage of this across Singapore, Malaysia, Thailand, Indonesia, Philippines, and Vietnam.
━━━━━━━━━━━━━━━━━
Share this with a colleague who is navigating ${topic}. Questions? Drop them below — we respond to every one.`,

    cta: isJobseeker
      ? `Save this post and share it with someone who is working through their job search right now.`
      : `Save this post and share it with a colleague who is dealing with ${topic}.`,

    hashtags: isJobseeker
      ? [`#${topic.replace(/\s+/g, '')}Guide`, '#CareerEducation', '#JobSearch', '#ElitezGroup', '#CareerTips', '#Singapore']
      : [`#${topic.replace(/\s+/g, '')}`, '#HREducation', '#SEABusiness', '#ElitezGroup', '#HRCompliance', '#RegionalHR', '#WorkplaceGuide'],

    visualDirection: isJobseeker
      ? `Carousel: Slide 1 — "Your ${topic} Guide" headline, Elitez Career Hub branding. Slides 2–5 — one section per slide (Challenge/4 Things/Career Hub/CTA). Warm colour palette. Mobile-optimised.`
      : `Carousel: Slide 1 — "Your Guide to ${topic}" headline, Elitez blue. Slides 2–5 — one section per slide (What/Why/How/Elitez). Consistent icons, clean layout. LinkedIn and Instagram dimensions.`,
  };

  return { professional, punchy, educational };
}

// ─── Draft Scoring ────────────────────────────────────────────────────────────

export function scoreDraftVersions(goal: ContentGoal, platform: Platform): DraftScore[] {
  const matrix: Record<ContentGoal, Record<DraftVersionType, { score: number; reason: string; bestFor: string }>> = {
    'Lead Generation': {
      professional: { score: 9, reason: 'Decision-makers respond to detailed, authoritative content that demonstrates expertise and invites a one-to-one conversation.', bestFor: 'LinkedIn B2B lead gen' },
      punchy: { score: 7, reason: 'High reach and engagement, but shorter posts drive less qualified conversions. Works well for top-of-funnel awareness feeding lead gen.', bestFor: 'Top-of-funnel visibility' },
      educational: { score: 6, reason: 'Educational content builds trust and nurtures leads over time, but rarely converts immediately. Better for warm audiences.', bestFor: 'Lead nurturing sequences' },
    },
    'Awareness': {
      professional: { score: 7, reason: 'Good for credibility and authority, but saves and shares are lower than educational content.', bestFor: 'Industry authority building' },
      punchy: { score: 8, reason: 'Short posts achieve the highest reach and reshare rate — ideal for top-of-funnel brand awareness beyond existing followers.', bestFor: 'Broad reach and visibility' },
      educational: { score: 9, reason: 'Educational posts earn the most saves and organic shares, maximising reach far beyond your existing network.', bestFor: 'Organic reach and saves' },
    },
    'Employer Branding': {
      professional: { score: 9, reason: 'Employer branding works best with thoughtful, authentic long-form content that demonstrates company values and leadership thinking to potential hires.', bestFor: 'Attracting senior and passive talent' },
      punchy: { score: 7, reason: 'Works well when tied to a specific cultural proof point, team milestone, or people story.', bestFor: 'Culture highlights and announcements' },
      educational: { score: 6, reason: 'Less directly effective for employer branding unless focused on career development and growth opportunities.', bestFor: 'Career development content' },
    },
    'Jobseeker Education': {
      professional: { score: 5, reason: 'Jobseekers generally prefer practical, actionable advice over thought leadership framing.', bestFor: 'Experienced professionals only' },
      punchy: { score: 7, reason: 'Concise tips with clear takeaways work well for mobile-first jobseeker audiences, especially on Instagram.', bestFor: 'Quick tips and motivation' },
      educational: { score: 10, reason: 'Structured, practical guides are exactly what jobseekers search for, save, and share widely. Perfect match for this goal.', bestFor: 'Career guides and step-by-step how-tos' },
    },
    'Recruitment Marketing': {
      professional: { score: 8, reason: 'Professional, values-rich content attracts passive candidates who are evaluating companies on culture and leadership — not just the role.', bestFor: 'Passive candidate attraction' },
      punchy: { score: 9, reason: 'Short, compelling recruitment posts consistently outperform longer ones — candidates decide quickly whether a company appeals to them.', bestFor: 'Job post amplification and reach' },
      educational: { score: 6, reason: 'Less directly effective for recruitment marketing, but builds employer brand over time through consistent helpfulness.', bestFor: 'Long-term employer brand building' },
    },
  };

  const goalScores = matrix[goal];

  const platformBonus: Record<Platform, Record<DraftVersionType, number>> = {
    LinkedIn: { professional: 1, punchy: 0, educational: 0 },
    Facebook: { professional: -1, punchy: 1, educational: 1 },
    Instagram: { professional: -2, punchy: 2, educational: 1 },
    Xiaohongshu: { professional: -1, punchy: 1, educational: 2 },
  };

  const result: DraftScore[] = (['professional', 'punchy', 'educational'] as DraftVersionType[]).map((v) => ({
    version: v,
    score: Math.min(10, Math.max(1, goalScores[v].score + (platformBonus[platform]?.[v] ?? 0))),
    reason: goalScores[v].reason,
    bestFor: goalScores[v].bestFor,
  }));

  const maxScore = Math.max(...result.map((r) => r.score));
  result.forEach((r) => { r.recommended = r.score === maxScore; });

  return result;
}

// ─── Regenerate Section ───────────────────────────────────────────────────────

export async function regenerateSection(
  section: keyof PostDraft,
  _current: PostDraft,
  ctx: { topic: string; platform: Platform; audience: string; tone: ContentTone }
): Promise<string | string[]> {
  await delay(1200);

  const { topic, audience } = ctx;
  const bb = getBrandBrainOverrides();
  const svc = getServiceContext(topic);

  const hooks = [
    `${topic}: what every ${audience} needs to understand — and what most advisors won't tell you.`,
    `We have worked with organisations across Southeast Asia on ${topic} for 15 years. Here is our honest take.`,
    `The ${audience} who approach ${topic} strategically are outperforming those who treat it as an operational task. Here is the difference.`,
    `A question worth sitting with: when did your organisation last formally review how you handle ${topic}?`,
    `${topic} in Southeast Asia has more moving parts than most ${audience} realise. Here is the part that catches companies off guard.`,
    `The most common ${topic} mistake is not the obvious one. It is the one that happens before anyone notices there is a problem.`,
    `If you manage ${topic} across more than one Southeast Asian country, this is for you.`,
  ];

  const captions = [
    `The conversation around ${topic} is shifting — and ${audience} who move first will have a real structural advantage.

What has changed:

✅ Regulatory complexity across SEA is increasing, not decreasing
✅ Companies that get ${topic} right reduce operational risk and direct costs simultaneously
✅ The cost of reactive problem-solving consistently exceeds the cost of proactive investment

${svc.proofPoint}.

The organisations winning right now are not doing anything complicated. They are executing the fundamentals — with the right specialist partner.`,
    `Let us be direct about ${topic}.

It is one of those things that looks manageable from the outside — until you are actually doing it at scale, across multiple countries, with a team that has competing priorities.

That is why ${audience} across Singapore, Malaysia, Thailand, and beyond increasingly work with regional specialists rather than building this capability from scratch in-house.

What makes the difference:
— Specialists who have solved this specific problem dozens of times
— Regional knowledge that internal teams cannot build overnight
— A structured approach that starts with your business goals, not a service catalogue

The right partner exists. The question is whether now is the right time to find one.`,
    `Here is what 15 years of working on ${topic} across Southeast Asia has taught us:

The companies that do this well are not necessarily the ones with the largest HR teams or budgets.

They are the ones who know what they do not know — and build the right partnerships before a problem forces their hand.

${svc.proofPoint}.

The investment in getting this right almost always costs less than fixing it after it breaks.`,
  ];

  const visuals = [
    `Clean infographic: problem vs solution framing. Elitez brand colours. Data-forward, minimal text. Highly shareable on ${ctx.platform}.`,
    `Typography-led design with a single pull quote from the post body. Elitez indigo gradient background, white text. Professional and distinctive.`,
    `Regional SEA map with country-specific insight relevant to ${topic}. Elitez Singapore anchor point. Reference-quality — save and share worthy.`,
    `Before/after comparison layout. Left panel: current challenge. Right panel: Elitez approach. Clean, professional, immediate visual contrast.`,
    `Carousel cover slide: bold topic title, Elitez blue background. Interior slides: consistent icon + headline + 2-line explanation. Final: Elitez CTA.`,
  ];

  const hashtagSets = [
    ['#HRSingapore', '#RegionalHR', '#ElitezGroup', '#SoutheastAsia', '#WorkforceSolutions', '#HRStrategy'],
    [`#${topic.split(' ').join('')}`, '#HRInsights', '#SEABusiness', '#PeopleOps', '#ElitezGroup', '#HRLeadership'],
    ['#HRCompliance', '#BusinessGrowth', '#SEASolutions', '#ElitezGroup', '#HRBestPractice', '#RegionalExpansion'],
    ['#HROutsourcing', '#SingaporeHR', '#TalentManagement', '#ElitezGroup', '#HRStrategy', '#SEAHiring'],
  ];

  if (section === 'hook') return rand(hooks);
  if (section === 'caption') return rand(captions);
  if (section === 'cta') return rand(bb.ctaTemplates);
  if (section === 'hashtags') return rand(hashtagSets);
  if (section === 'visualDirection') return rand(visuals);
  return '';
}

// ─── Transform Section ────────────────────────────────────────────────────────

export async function transformSection(
  action: TransformAction,
  text: string,
  section: 'hook' | 'caption' | 'cta',
  ctx: { topic: string; platform: Platform; audience: string }
): Promise<string> {
  await delay(1000);

  const { topic, audience } = ctx;
  const svc = getServiceContext(topic);

  const transforms: Record<TransformAction, Record<typeof section, string[]>> = {
    'make-professional': {
      hook: [
        `For ${audience} navigating ${topic}, the strategic path forward requires more than convention — it requires precision and the right partner.`,
        `The organisations that manage ${topic} most effectively share one characteristic: they treat it as a leadership priority, not an operational footnote.`,
        `In our 15 years of advising organisations across Southeast Asia on ${topic}, one pattern consistently separates high-performers from the rest.`,
      ],
      caption: [
        `${text
          .replace(/\bguys\b/gi, 'colleagues')
          .replace(/\bamazing\b/gi, 'exceptional')
          .replace(/\bawesome\b/gi, 'commendable')
          .replace(/\byou guys\b/gi, 'your organisation')}\n\nAt Elitez, we bring 15 years of regional HR expertise to help organisations navigate this with clarity and confidence.`,
        `For ${audience} seeking a structured approach to ${topic}, the following framework reflects what we consistently observe across our regional client base:\n\n${text}`,
      ],
      cta: [
        `We welcome the opportunity to discuss your organisation's specific requirements. Please connect with us or visit elitez.asia to explore how we can support you.`,
        `If this is a priority for your organisation this quarter, we would be glad to share what we are seeing on the ground. Please connect with our regional team.`,
      ],
    },

    'make-less-selling': {
      hook: [
        `Something worth considering if you manage ${topic} for ${audience}:`,
        `A pattern we have observed across organisations navigating ${topic} in Southeast Asia:`,
        `Not every organisation approaches ${topic} the same way. Here is what tends to separate the ones that get it right.`,
      ],
      caption: [
        `${text
          .replace(/\bElitez\b/g, 'a regional HR specialist')
          .replace(/\bbook a (free )?call\b/gi, '')
          .replace(/\bcontact us\b/gi, '')
          .replace(/\bour team\b/gi, 'a specialist team')}\n\nWorth discussing with whoever manages this in your organisation.`,
        `Some observations from the field on ${topic} — take what is useful for your situation:\n\n${text.split('\n').slice(0, 6).join('\n')}\n\nThese patterns may or may not reflect your specific context. The variables matter.`,
      ],
      cta: [
        `What is your experience with this? We find practitioner perspectives in the comments far more useful than anything we could write ourselves.`,
        `Agree or have a different experience? Drop a comment — genuinely curious what ${audience} are seeing on this.`,
      ],
    },

    shorten: {
      hook: [
        text.split(/[.!?]/)[0].trim() + '.',
        text.split('\n')[0].trim(),
        `${topic}: what ${audience} need to know — and what is often missed.`,
      ],
      caption: [
        text.split('\n').slice(0, 5).join('\n').trim() + '\n\n[Full breakdown in the comments ↓]',
        text.split('\n').filter(Boolean).slice(0, 4).join('\n').trim(),
      ],
      cta: [
        `Visit elitez.asia to learn more.`,
        `DM us to continue the conversation.`,
        `Connect with us for a 20-minute intro call — no pitch, just context.`,
      ],
    },

    'stronger-cta': {
      hook: [text],
      caption: [text],
      cta: [
        `If ${topic} is on your agenda this quarter, this is worth a 20-minute conversation. Our team is taking on a limited number of new engagements this month. Visit elitez.asia or reply directly to arrange a call.`,
        `Ready to move past the guesswork on ${topic}? Reply "READY" in the comments or send us a DM — our regional specialists will respond within one business day.`,
        `The next step is simple: visit elitez.asia/${svc.slug} for a plain-language overview, or book a 15-minute intro call with no commitment. We operate across Singapore, Malaysia, Thailand, and the broader SEA region.`,
      ],
    },

    'make-educational': {
      hook: [
        `A practical guide to ${topic} for ${audience} — plain language, no jargon. Save this. 🔖`,
        `Everything ${audience} should know about ${topic}, structured clearly. Read this before your next decision on it.`,
        `${topic} explained in plain language — what it is, why it matters, and what to do about it. 🔖`,
      ],
      caption: [
        `Here is a structured breakdown of ${topic} for ${audience}.

━━━━━━━━━━━━━━━━━
📌 WHAT IT IS
${text.split('\n')[0]}
━━━━━━━━━━━━━━━━━
📌 WHY IT MATTERS
The organisations that get this right consistently reduce risk, lower costs, and free their teams to focus on higher-value work.
━━━━━━━━━━━━━━━━━
📌 WHAT TO DO ABOUT IT
1️⃣ Assess — where is your current setup falling short?
2️⃣ Map — which requirements and jurisdictions apply?
3️⃣ Partner — find a specialist with specific regional experience
4️⃣ Review — build a regular audit cadence, not a one-time fix
━━━━━━━━━━━━━━━━━
Share this with a colleague who is navigating ${topic}. Questions in the comments — we read and respond to every one.`,
      ],
      cta: [
        `Save this post and share it with a colleague. If you have questions, drop them in the comments — we will answer every one.`,
        `If this was useful, follow Elitez for weekly plain-language HR guides across Southeast Asia.`,
      ],
    },

    'carousel-outline': {
      hook: [text],
      caption: [
        `CAROUSEL OUTLINE — ${topic.toUpperCase()}

SLIDE 1 — COVER
Headline: "${text.split(/[.!?\n]/)[0].trim()}"
Subheading: A guide for ${audience}
Visual: Elitez brand colours, bold typography

SLIDE 2 — THE PROBLEM
Key insight: [Why this matters right now]
One-line stat or proof point
Visual: Icon + short bullet

SLIDE 3 — COMMON MISTAKE
What most ${audience} get wrong
Why it happens
Visual: Red X / corrective arrow

SLIDE 4 — THE FRAMEWORK
Step 1: [Assess your situation]
Step 2: [Identify the right approach]
Step 3: [Partner with a specialist]
Visual: Numbered list, icons per step

SLIDE 5 — HOW ELITEZ HELPS
Service: ${svc.service}
${svc.proofPoint}
Visual: Elitez service icon, clean layout

SLIDE 6 — CTA
"Follow Elitez for more HR guides across Southeast Asia"
Website: elitez.asia
Visual: Elitez logo, social handles, CTA button style`,
      ],
      cta: [
        `Follow Elitez for weekly carousel guides on HR, compliance, and workforce strategy across Southeast Asia.`,
        `Save this carousel and share it with your team. More guides like this every week on the Elitez page.`,
      ],
    },
  };

  const options = transforms[action][section];
  return rand(options);
}
