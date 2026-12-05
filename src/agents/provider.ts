export type AIProviderName = 'gemini' | 'openai' | 'openrouter' | 'ollama' | 'ffmpeg' | 'tts' | 'suno' | 'image_ai' | 'video_ai';

export interface AIExecutionResult {
  ok: boolean;
  provider: AIProviderName;
  model: string;
  output: string;
  tokensUsed: number;
  costUsd: number;
  error?: string;
}

export async function executeWithProvider(
  provider: AIProviderName,
  systemPrompt: string,
  userPrompt: string
): Promise<AIExecutionResult> {
  // 1. Google Gemini
  if (provider === 'gemini') {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return { ok: false, provider, model: 'gemini-2.0-flash', output: '', tokensUsed: 0, costUsd: 0, error: 'GEMINI_API_KEY not configured in .env.local' };
    }
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nTask:\n${userPrompt}` }] }],
        }),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, provider, model: 'gemini-2.0-flash', output: '', tokensUsed: 0, costUsd: 0, error: data?.error?.message || 'Gemini API error' };
    }
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const tokens = data?.usageMetadata?.totalTokenCount || 0;
    return { ok: true, provider, model: 'gemini-2.0-flash', output: text, tokensUsed: tokens, costUsd: 0 };
  }

  // 2. OpenAI GPT
  if (provider === 'openai') {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return { ok: false, provider, model: 'gpt-4o-mini', output: '', tokensUsed: 0, costUsd: 0, error: 'OPENAI_API_KEY not configured in .env.local' };
    }
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, provider, model: 'gpt-4o-mini', output: '', tokensUsed: 0, costUsd: 0, error: data?.error?.message || 'OpenAI API error' };
    }
    const text = data?.choices?.[0]?.message?.content || '';
    const tokens = data?.usage?.total_tokens || 0;
    return { ok: true, provider, model: 'gpt-4o-mini', output: text, tokensUsed: tokens, costUsd: Number(((tokens / 1000) * 0.00015).toFixed(6)) };
  }

  // 3. Local Ollama
  if (provider === 'ollama') {
    const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    const model = process.env.OLLAMA_MODEL || 'llama3.2';
    try {
      const res = await fetch(`${baseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, prompt: `${systemPrompt}\n\n${userPrompt}`, stream: false }),
      });
      const data = await res.json();
      return { ok: true, provider, model, output: data.response || '', tokensUsed: data.eval_count || 0, costUsd: 0 };
    } catch (e) {
      return { ok: false, provider, model, output: '', tokensUsed: 0, costUsd: 0, error: `Ollama unreachable: ${String(e)}` };
    }
  }

  return {
    ok: false,
    provider,
    model: provider,
    output: '',
    tokensUsed: 0,
    costUsd: 0,
    error: `Provider "${provider}" requires external worker/API configuration.`,
  };
}
