import { NextRequest, NextResponse } from 'next/server';
import { callAI, extractJSON } from '@/lib/aiClient';
import { buildGenerateAnglesPrompt } from '@/lib/prompts';
import { generateAngles } from '@/lib/mockAI';
import { generateId } from '@/lib/storage';
import { ContentAngle, IdeaFormData, BrandBrainOverrides } from '@/types';

const isDev = process.env.NODE_ENV === 'development';

function validateAngles(raw: unknown): ContentAngle[] {
  if (!Array.isArray(raw)) throw new Error('Expected array');
  const validFormats = ['Text Post', 'Carousel', 'Infographic', 'Short Video'];
  const validPillars = ['HR Insights', 'Employer Solutions', 'Jobseeker Support', 'Regional Market', 'Company Culture'];
  const validStages = ['Awareness', 'Consideration', 'Lead Generation'];

  return raw.map((item: Record<string, unknown>, i: number) => {
    if (!item.title || !item.hookIdea || !item.whyItWorks) {
      throw new Error(`Angle ${i} missing required fields`);
    }
    return {
      id: generateId(),
      title: String(item.title),
      hookIdea: String(item.hookIdea),
      painPoint: item.painPoint ? String(item.painPoint) : undefined,
      whyItWorks: String(item.whyItWorks),
      suggestedFormat: validFormats.includes(String(item.suggestedFormat))
        ? (String(item.suggestedFormat) as ContentAngle['suggestedFormat'])
        : 'Text Post',
      ctaDirection: item.ctaDirection ? String(item.ctaDirection) : undefined,
      visualIdea: item.visualIdea ? String(item.visualIdea) : undefined,
      audienceNote: item.audienceNote ? String(item.audienceNote) : undefined,
      contentPillar: validPillars.includes(String(item.contentPillar))
        ? String(item.contentPillar)
        : 'HR Insights',
      funnelStage: validStages.includes(String(item.funnelStage))
        ? (String(item.funnelStage) as ContentAngle['funnelStage'])
        : 'Awareness',
    } satisfies ContentAngle;
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      form?: IdeaFormData;
      brandBrain?: Partial<BrandBrainOverrides>;
    };

    if (!body.form?.topic) {
      return NextResponse.json({ error: 'Missing form.topic' }, { status: 400 });
    }

    // Try real AI
    try {
      const { system, user } = buildGenerateAnglesPrompt(body.form, body.brandBrain);
      const raw = await callAI(system, user);
      const parsed = extractJSON(raw);
      const angles = validateAngles(parsed);
      return NextResponse.json({ data: angles, source: 'ai', fallback: false });
    } catch (aiError) {
      if (isDev) console.warn('[generate-angles] AI failed, using mock:', aiError);
    }

    // Mock fallback
    const angles = await generateAngles(body.form);
    return NextResponse.json({ data: angles, source: 'mock', fallback: true });
  } catch (error) {
    return NextResponse.json(
      { error: isDev ? String(error) : 'Generation failed. Please try again.' },
      { status: 500 }
    );
  }
}
