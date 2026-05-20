import { NextResponse } from 'next/server';
import { getAIProvider } from '@/lib/aiClient';

export async function GET() {
  const provider = getAIProvider();
  return NextResponse.json({
    provider,
    claude: !!process.env.ANTHROPIC_API_KEY,
    openai: !!process.env.OPENAI_API_KEY,
    model:
      provider === 'claude'
        ? (process.env.CLAUDE_MODEL ?? 'claude-sonnet-4-6')
        : provider === 'openai'
        ? (process.env.OPENAI_MODEL ?? 'gpt-4o')
        : null,
  });
}
