import { NextResponse } from 'next/server';
import { runAgentBrain } from '@/agents/runtime';
import { appendLog } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { agentId, taskPrompt } = await request.json();
    if (!agentId || !taskPrompt) {
      return NextResponse.json({ ok: false, error: 'agentId and taskPrompt are required' }, { status: 400 });
    }
    const result = await runAgentBrain(agentId, taskPrompt);
    appendLog(
      `AGENT:${agentId}`,
      result.ok
        ? `Completed via ${result.provider} (${result.model}), tokens=${result.tokensUsed}`
        : `Failed/Waiting: ${result.error}`
    );
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}
