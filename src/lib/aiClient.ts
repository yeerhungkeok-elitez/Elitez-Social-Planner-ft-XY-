// Server-only — never import this from client components

export type AIProvider = 'claude' | 'openai' | 'mock';

export function getAIProvider(): AIProvider {
  if (process.env.ANTHROPIC_API_KEY) return 'claude';
  if (process.env.OPENAI_API_KEY) return 'openai';
  return 'mock';
}

/** Throws if no AI provider is configured — callers should catch and fall back to mock. */
export async function callAI(systemPrompt: string, userPrompt: string): Promise<string> {
  const provider = getAIProvider();
  if (provider === 'claude') return callClaude(systemPrompt, userPrompt);
  if (provider === 'openai') return callOpenAI(systemPrompt, userPrompt);
  throw new Error('No AI provider configured');
}

async function callClaude(systemPrompt: string, userPrompt: string): Promise<string> {
  const Anthropic = (await import('@anthropic-ai/sdk')).default;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const model = process.env.CLAUDE_MODEL ?? 'claude-sonnet-4-6';

  const message = await client.messages.create({
    model,
    max_tokens: 4096,
    // Cache the system prompt — same brand context is reused across all calls
    system: [
      {
        type: 'text',
        text: systemPrompt,
        cache_control: { type: 'ephemeral' },
      } as Parameters<typeof client.messages.create>[0]['system'] extends Array<infer T> ? T : never,
    ],
    messages: [{ role: 'user', content: userPrompt }],
  });

  const block = message.content[0];
  if (block.type !== 'text') throw new Error('Unexpected Claude response type');
  return block.text;
}

async function callOpenAI(systemPrompt: string, userPrompt: string): Promise<string> {
  const OpenAI = (await import('openai')).default;
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL ?? 'gpt-4o';

  const completion = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    max_tokens: 4096,
    response_format: { type: 'json_object' },
  });

  return completion.choices[0].message.content ?? '';
}

/** Extract JSON from AI response, handling markdown code fences. */
export function extractJSON(text: string): unknown {
  // Direct parse
  try { return JSON.parse(text); } catch {}

  // Strip markdown code block
  const fenced = text.match(/```(?:json)?\s*\n?([\s\S]+?)\n?\s*```/);
  if (fenced) {
    try { return JSON.parse(fenced[1]); } catch {}
  }

  // Find first [ or { to last ] or }
  const start = Math.min(
    text.indexOf('[') === -1 ? Infinity : text.indexOf('['),
    text.indexOf('{') === -1 ? Infinity : text.indexOf('{'),
  );
  const end = Math.max(text.lastIndexOf(']'), text.lastIndexOf('}'));
  if (start < Infinity && end > start) {
    try { return JSON.parse(text.slice(start, end + 1)); } catch {}
  }

  throw new Error(`Could not extract JSON from response: ${text.slice(0, 300)}`);
}
