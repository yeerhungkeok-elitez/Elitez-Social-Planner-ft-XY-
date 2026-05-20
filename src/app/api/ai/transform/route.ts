import { NextRequest, NextResponse } from 'next/server';
import { callAI, extractJSON } from '@/lib/aiClient';
import { buildTransformPrompt } from '@/lib/prompts';
import { transformSection } from '@/lib/mockAI';
import { TransformAction, BrandBrainOverrides, Platform } from '@/types';

const isDev = process.env.NODE_ENV === 'development';

const validActions: TransformAction[] = [
  'make-professional',
  'make-less-selling',
  'shorten',
  'stronger-cta',
  'make-educational',
  'carousel-outline',
];
const validSections = ['hook', 'caption', 'cta'] as const;
type TransformSection = typeof validSections[number];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      action?: string;
      text?: string;
      section?: string;
      ctx?: { topic: string; platform: string; audience: string };
      brandBrain?: Partial<BrandBrainOverrides>;
    };

    if (!body.action || !validActions.includes(body.action as TransformAction)) {
      return NextResponse.json({ error: 'Invalid or missing action' }, { status: 400 });
    }
    if (!body.text) {
      return NextResponse.json({ error: 'Missing text' }, { status: 400 });
    }
    if (!body.section || !validSections.includes(body.section as TransformSection)) {
      return NextResponse.json({ error: 'Invalid or missing section' }, { status: 400 });
    }
    if (!body.ctx?.topic) {
      return NextResponse.json({ error: 'Missing ctx.topic' }, { status: 400 });
    }

    const action = body.action as TransformAction;
    const section = body.section as TransformSection;

    // Try real AI
    try {
      const { system, user } = buildTransformPrompt(
        action,
        body.text,
        section,
        body.ctx,
        body.brandBrain
      );
      const raw = await callAI(system, user);
      const parsed = extractJSON(raw) as { result: string };
      if (typeof parsed?.result !== 'string') throw new Error('No result string in response');
      return NextResponse.json({ data: parsed.result, source: 'ai', fallback: false });
    } catch (aiError) {
      if (isDev) console.warn('[transform] AI failed, using mock:', aiError);
    }

    // Mock fallback
    const result = await transformSection(action, body.text, section, {
      ...body.ctx,
      platform: body.ctx.platform as Platform,
    });
    return NextResponse.json({ data: result, source: 'mock', fallback: true });
  } catch (error) {
    return NextResponse.json(
      { error: isDev ? String(error) : 'Transform failed. Please try again.' },
      { status: 500 }
    );
  }
}
