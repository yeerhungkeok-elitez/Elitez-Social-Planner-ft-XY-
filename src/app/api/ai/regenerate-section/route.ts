import { NextRequest, NextResponse } from 'next/server';
import { callAI, extractJSON } from '@/lib/aiClient';
import { buildRegenerateSectionPrompt } from '@/lib/prompts';
import { regenerateSection } from '@/lib/mockAI';
import { PostDraft, BrandBrainOverrides, Platform, ContentTone } from '@/types';

const isDev = process.env.NODE_ENV === 'development';

const validSections = ['hook', 'caption', 'cta', 'hashtags', 'visualDirection'] as const;
type Section = keyof PostDraft;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      section?: string;
      current?: PostDraft;
      ctx?: { topic: string; platform: string; audience: string; tone: string };
      brandBrain?: Partial<BrandBrainOverrides>;
    };

    if (!body.section || !validSections.includes(body.section as Section)) {
      return NextResponse.json({ error: 'Invalid or missing section' }, { status: 400 });
    }
    if (!body.current || !body.ctx?.topic) {
      return NextResponse.json({ error: 'Missing current post or ctx' }, { status: 400 });
    }

    const section = body.section as Section;

    // Try real AI
    try {
      const { system, user } = buildRegenerateSectionPrompt(
        section,
        body.current,
        body.ctx,
        body.brandBrain
      );
      const raw = await callAI(system, user);
      const parsed = extractJSON(raw) as { result: string | string[] };
      if (parsed?.result === undefined) throw new Error('No result field in response');
      return NextResponse.json({ data: parsed.result, source: 'ai', fallback: false });
    } catch (aiError) {
      if (isDev) console.warn('[regenerate-section] AI failed, using mock:', aiError);
    }

    // Mock fallback
    const result = await regenerateSection(section, body.current, {
      ...body.ctx,
      platform: body.ctx.platform as Platform,
      tone: body.ctx.tone as ContentTone,
    });
    return NextResponse.json({ data: result, source: 'mock', fallback: true });
  } catch (error) {
    return NextResponse.json(
      { error: isDev ? String(error) : 'Regeneration failed. Please try again.' },
      { status: 500 }
    );
  }
}
