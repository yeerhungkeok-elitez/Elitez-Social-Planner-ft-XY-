import { NextRequest, NextResponse } from 'next/server';
import { callAI, extractJSON } from '@/lib/aiClient';
import { buildGenerateDraftsPrompt } from '@/lib/prompts';
import { generateDraftVersions } from '@/lib/mockAI';
import { ContentAngle, IdeaFormData, BrandBrainOverrides, DraftVersions, PostDraft } from '@/types';

const isDev = process.env.NODE_ENV === 'development';

function validatePostDraft(raw: unknown, label: string): PostDraft {
  const item = raw as Record<string, unknown>;
  if (!item || typeof item !== 'object') throw new Error(`${label}: not an object`);
  return {
    hook: String(item.hook ?? ''),
    caption: String(item.caption ?? ''),
    cta: String(item.cta ?? ''),
    hashtags: Array.isArray(item.hashtags)
      ? item.hashtags.map(String)
      : String(item.hashtags ?? '').split(/\s+/).filter(Boolean),
    visualDirection: String(item.visualDirection ?? ''),
  };
}

function validateDraftVersions(raw: unknown): DraftVersions {
  const obj = raw as Record<string, unknown>;
  if (!obj || typeof obj !== 'object') throw new Error('Expected object with version keys');
  if (!obj.professional || !obj.punchy || !obj.educational) {
    throw new Error('Missing one or more version keys');
  }
  return {
    professional: validatePostDraft(obj.professional, 'professional'),
    punchy: validatePostDraft(obj.punchy, 'punchy'),
    educational: validatePostDraft(obj.educational, 'educational'),
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      angle?: ContentAngle;
      form?: IdeaFormData;
      brandBrain?: Partial<BrandBrainOverrides>;
    };

    if (!body.angle?.id || !body.form?.topic) {
      return NextResponse.json({ error: 'Missing angle or form.topic' }, { status: 400 });
    }

    // Try real AI
    try {
      const { system, user } = buildGenerateDraftsPrompt(body.angle, body.form, body.brandBrain);
      const raw = await callAI(system, user);
      const parsed = extractJSON(raw);
      const versions = validateDraftVersions(parsed);
      return NextResponse.json({ data: versions, source: 'ai', fallback: false });
    } catch (aiError) {
      if (isDev) console.warn('[generate-drafts] AI failed, using mock:', aiError);
    }

    // Mock fallback
    const versions = await generateDraftVersions(body.angle, body.form);
    return NextResponse.json({ data: versions, source: 'mock', fallback: true });
  } catch (error) {
    return NextResponse.json(
      { error: isDev ? String(error) : 'Generation failed. Please try again.' },
      { status: 500 }
    );
  }
}
