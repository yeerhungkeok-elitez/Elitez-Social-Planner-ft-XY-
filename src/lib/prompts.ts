import { BrandBrainOverrides, ContentAngle, IdeaFormData, PostDraft, TransformAction } from '@/types';
import { DEFAULT_BRAND_BRAIN_OVERRIDES } from '@/types';

// ─── Brand Context (shared system prompt base) ────────────────────────────────

export function buildBrandContextPrompt(bb?: Partial<BrandBrainOverrides>): string {
  const merged = { ...DEFAULT_BRAND_BRAIN_OVERRIDES, ...bb };

  return `You are a senior content strategist for Elitez Group, a regional HR solutions provider headquartered in Singapore.

COMPANY OVERVIEW:
- Elitez Group — founded 2009, headquartered in Singapore
- Operates across: Singapore, Malaysia, Thailand, Indonesia, Philippines, Vietnam
- Serves both employers and jobseekers with end-to-end HR solutions
- Website: elitez.asia

ELITEZ SERVICES:
1. Permanent Recruitment — specialist talent acquisition for permanent roles
2. Temporary & Contract Staffing — flexible workforce for project-based and seasonal needs
3. Executive Search — confidential senior and C-suite leadership placement
4. HR Outsourcing — full or partial HR function outsourcing, ideal for SMEs
5. Payroll & HR Admin — multi-country payroll with statutory compliance (CPF, EPF, SSO, BPJS, etc.)
6. Employer of Record (EOR) — hire in SEA markets without setting up a local entity
7. Career Hub — career guidance, resume writing, and interview preparation for jobseekers
8. Training & Workforce Development — accredited programmes including WSQ-funded options in Singapore
9. Job Redesign+ — role and workflow redesign for productivity, with Singapore government co-funding available

PROOF POINTS (use only these — never invent statistics):
${merged.proofPoints.map((p) => `- ${p}`).join('\n')}

TONE AND VOICE — DO THIS:
${merged.doThis.map((d) => `- ${d}`).join('\n')}

TONE AND VOICE — AVOID THIS:
${merged.avoidThis.map((a) => `- ${a}`).join('\n')}

BANNED PHRASES (never use):
${merged.bannedPhrases.map((b) => `- "${b}"`).join('\n')}
- "In today's fast-paced world"
- "In today's digital age"
- "The world is changing"
- Any invented statistics ("73% of companies...", "studies show...", "research indicates...")
- Generic HR platitudes ("people are our greatest asset", "our people are everything")

CTA GUIDANCE (use these templates or write similar):
${merged.ctaTemplates.map((c) => `- ${c}`).join('\n')}

LINKEDIN POST QUALITY RULES:
- Professional version: 0 emojis, 200–300 words, long-form thought leadership, use → for bullets
- Punchy version: max 3 emojis, 80–120 words, scroll-stopping, short line breaks, use ⚡ or ✅ for bullets
- Educational version: 250–350 words, structured with ━━━━━ separators and 📌 section headers (WHAT / WHY / HOW / ELITEZ HELPS)
- All versions: posts must feel written by a thoughtful practitioner, not a marketing department
- All versions: end with a question or soft CTA that invites genuine conversation
- Do not hard-sell — lead with genuine value, mention Elitez briefly and credibly

You must respond with valid JSON only. No prose, no markdown, no explanations — only the JSON structure specified.`;
}

// ─── Generate Angles ──────────────────────────────────────────────────────────

export function buildGenerateAnglesPrompt(
  form: IdeaFormData,
  bb?: Partial<BrandBrainOverrides>
): { system: string; user: string } {
  const system = buildBrandContextPrompt(bb);

  const user = `Generate 5 to 6 distinct content angles for a ${form.platform} post.

BRIEF:
- Topic: ${form.topic}
- Platform: ${form.platform}
- Target Audience: ${form.audience}
- Content Goal: ${form.goal}
- Tone: ${form.tone}
- Campaign: ${form.campaign || 'None specified'}

REQUIREMENTS:
- Each angle must be specific to the Elitez service most relevant to this topic
- Each angle must address a real, specific pain point — not a generic business problem
- Vary the funnel stage across the angles (not all Awareness, not all Lead Generation)
- Include at least one angle that is contrarian or challenges a common assumption
- Include at least one angle that is specifically educational or framework-based
- Do not repeat the same structural angle (e.g., two "hidden cost" angles)
- "whyItWorks" must include a specific reason grounded in Elitez's expertise

RESPOND WITH THIS JSON ARRAY (no other text):
[
  {
    "title": "string — angle title, 5–8 words",
    "hookIdea": "string — the specific hook or opening angle, 2–3 sentences",
    "painPoint": "string — the specific pain point this addresses, 2–3 sentences",
    "whyItWorks": "string — why this angle works for Elitez specifically, 2–3 sentences",
    "suggestedFormat": "Text Post | Carousel | Infographic | Short Video",
    "ctaDirection": "string — the CTA approach for this angle, 1–2 sentences",
    "visualIdea": "string — design brief for the visual, 2–3 sentences",
    "audienceNote": "string — how this specific audience will respond, 1–2 sentences",
    "contentPillar": "HR Insights | Employer Solutions | Jobseeker Support | Regional Market | Company Culture",
    "funnelStage": "Awareness | Consideration | Lead Generation"
  }
]`;

  return { system, user };
}

// ─── Generate Drafts ──────────────────────────────────────────────────────────

export function buildGenerateDraftsPrompt(
  angle: ContentAngle,
  form: IdeaFormData,
  bb?: Partial<BrandBrainOverrides>
): { system: string; user: string } {
  const system = buildBrandContextPrompt(bb);

  const user = `Generate 3 LinkedIn post versions (Professional, Punchy, Educational) for the selected angle below.

CONTENT BRIEF:
- Topic: ${form.topic}
- Platform: ${form.platform}
- Target Audience: ${form.audience}
- Content Goal: ${form.goal}
- Tone: ${form.tone}

SELECTED ANGLE:
- Title: ${angle.title}
- Hook Idea: ${angle.hookIdea}
- Pain Point: ${angle.painPoint ?? 'Not specified'}
- Why It Works: ${angle.whyItWorks}
- CTA Direction: ${angle.ctaDirection ?? 'Not specified'}

VERSION REQUIREMENTS:

PROFESSIONAL (LinkedIn thought leadership):
- Hook: 1–2 sentences, formal, no emojis, grabs attention with an insight or observation
- Caption: 200–300 words, use → for bullets, structured argument, mention Elitez briefly and credibly
- CTA: Conversational, invites a response or connection
- Hashtags: 6–7, professional mix (#HRStrategy, #SoutheastAsia, service-specific, etc.)
- Visual: Clean, professional design brief

PUNCHY (scroll-stopping, mobile-first):
- Hook: 1–2 short sentences, ends with ↓, bold and specific (not generic)
- Caption: 80–120 words, ⚡ or ✅ bullet points, short line breaks, strong opening claim
- CTA: Short and direct, 1 sentence
- Hashtags: 4–5, broader reach
- Visual: High-contrast, bold design brief

EDUCATIONAL (guide/framework, carousel-ready):
- Hook: Promises specific value, ends with 🔖
- Caption: 250–350 words, use ━━━━━ separators between sections, use 📌 headers (WHAT IT IS / WHY IT MATTERS / THE APPROACH / HOW ELITEZ HELPS), use numbered steps 1️⃣ 2️⃣ 3️⃣
- CTA: Encourage saving and sharing
- Hashtags: 6–7, educational focus (#HREducation, #Guide, service-specific, etc.)
- Visual: Carousel format brief

RESPOND WITH THIS JSON OBJECT (no other text):
{
  "professional": {
    "hook": "string",
    "caption": "string",
    "cta": "string",
    "hashtags": ["#Tag1", "#Tag2"],
    "visualDirection": "string"
  },
  "punchy": {
    "hook": "string",
    "caption": "string",
    "cta": "string",
    "hashtags": ["#Tag1", "#Tag2"],
    "visualDirection": "string"
  },
  "educational": {
    "hook": "string",
    "caption": "string",
    "cta": "string",
    "hashtags": ["#Tag1", "#Tag2"],
    "visualDirection": "string"
  }
}`;

  return { system, user };
}

// ─── Regenerate Section ───────────────────────────────────────────────────────

export function buildRegenerateSectionPrompt(
  section: keyof PostDraft,
  current: PostDraft,
  ctx: { topic: string; platform: string; audience: string; tone: string },
  bb?: Partial<BrandBrainOverrides>
): { system: string; user: string } {
  const system = buildBrandContextPrompt(bb);

  const sectionDescriptions: Record<keyof PostDraft, string> = {
    hook: 'A scroll-stopping opening line or two for the LinkedIn post. Make it specific, credible, and immediately relevant to the audience. No generic openings.',
    caption: 'The main body of the LinkedIn post. Should be substantive, Elitez-specific, and valuable to the reader. Use appropriate formatting for LinkedIn.',
    cta: 'A call to action that feels natural and invites genuine engagement. Avoid hard-sell language.',
    hashtags: 'A set of relevant hashtags for this post. Mix specific service hashtags, regional hashtags, and broader HR/business hashtags.',
    visualDirection: 'A brief for the visual or design team. Be specific about format, content, style, and dimensions.',
  };

  const isHashtags = section === 'hashtags';

  const user = `Regenerate the ${section} section for this LinkedIn post.

CONTEXT:
- Topic: ${ctx.topic}
- Platform: ${ctx.platform}
- Audience: ${ctx.audience}
- Tone: ${ctx.tone}

CURRENT POST:
Hook: ${current.hook}
Caption: ${current.caption.slice(0, 300)}${current.caption.length > 300 ? '...' : ''}
CTA: ${current.cta}
Hashtags: ${current.hashtags.join(' ')}

WHAT TO GENERATE:
${sectionDescriptions[section]}

Write a fresh, better version — not a minor variation of the existing one.
${isHashtags ? 'Return an array of 6–8 hashtags.' : 'Return a single string.'}

RESPOND WITH THIS JSON (no other text):
${isHashtags
    ? '{ "result": ["#Tag1", "#Tag2", "#Tag3", "#Tag4", "#Tag5", "#Tag6"] }'
    : '{ "result": "the regenerated text here" }'
}`;

  return { system, user };
}

// ─── Transform Section ────────────────────────────────────────────────────────

const transformDescriptions: Record<TransformAction, string> = {
  'make-professional': 'Rewrite in a formal, authoritative tone suitable for senior LinkedIn audiences. Remove casual language, contractions, and emojis. Add credibility markers (15 years of experience, regional expertise). Keep the core message but elevate the language.',
  'make-less-selling': 'Reduce the promotional tone. Remove or soften direct mentions of Elitez. Remove CTAs asking people to contact us. Make it feel like genuine industry insight from a practitioner, not a vendor pitch. The Elitez brand will still be visible but not pushed.',
  'shorten': 'Reduce to 40–50% of the original length. Keep only the most impactful ideas. Preserve the core argument but cut examples, elaboration, and repetition. Make every word earn its place.',
  'stronger-cta': 'Rewrite the CTA to be more specific, urgent, and action-oriented. Include a specific next step (book a call, reply with a word, visit a specific page). Add a reason to act now without being pushy or using banned phrases.',
  'make-educational': 'Convert to an educational, structured format. Add ━━━ separators and 📌 section headers. Include numbered steps where applicable. Make it feel like a guide or framework rather than an opinion or pitch. Lead with "what you need to know" framing.',
  'carousel-outline': 'Convert to a carousel slide-by-slide outline. Format as: SLIDE 1 (cover), SLIDE 2-N (one idea per slide with headline + 1-2 line description), FINAL SLIDE (CTA). Each slide should have a headline and 1-2 lines of supporting content. Design notes in parentheses.',
};

export function buildTransformPrompt(
  action: TransformAction,
  text: string,
  section: 'hook' | 'caption' | 'cta',
  ctx: { topic: string; platform: string; audience: string },
  bb?: Partial<BrandBrainOverrides>
): { system: string; user: string } {
  const system = buildBrandContextPrompt(bb);

  const user = `Transform the following ${section} section from a LinkedIn post about "${ctx.topic}" targeting "${ctx.audience}".

TRANSFORM ACTION: ${action.toUpperCase().replace(/-/g, ' ')}
INSTRUCTION: ${transformDescriptions[action]}

ORIGINAL TEXT:
${text}

REQUIREMENTS:
- Maintain the core subject matter and Elitez context
- Do not add fake statistics or unsupported claims
- Result must be suitable for LinkedIn, targeting ${ctx.audience}
- Do not use any banned phrases

RESPOND WITH THIS JSON (no other text):
{ "result": "the transformed text here" }`;

  return { system, user };
}
