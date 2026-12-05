import { NextResponse } from 'next/server';
import { AGENT_BRAINS, runAgentBrain } from '@/agents/runtime';
import { appendLog, createCommandEntry, updateCommandEntry } from '@/lib/db';

function resolveAgentId(agentId?: string, prompt?: string): string {
  if (agentId && AGENT_BRAINS[agentId]) return agentId;
  const text = (prompt || '').toLowerCase();
  for (const [id, cfg] of Object.entries(AGENT_BRAINS)) {
    if (id === 'gm-ai') continue;
    const firstName = cfg.name.toLowerCase().replace(/^dr\.\s*|^prof\.\s*/, '');
    if (text.includes(cfg.name.toLowerCase()) || text.includes(firstName)) {
      return id;
    }
  }
  return 'gm-ai';
}

export async function POST(request: Request) {
  const startTime = Date.now();
  let commandId = '';

  try {
    const body = await request.json();
    const { agentId, taskPrompt, command } = body as {
      agentId?: string;
      taskPrompt?: string;
      command?: string;
    };

    const rawCommand = (command || taskPrompt || '').trim();
    if (!rawCommand) {
      return NextResponse.json({ ok: false, error: 'taskPrompt or command is required' }, { status: 400 });
    }

    const resolvedAgentId = resolveAgentId(agentId, rawCommand);
    const agentCfg = AGENT_BRAINS[resolvedAgentId];
    const now = new Date().toISOString();
    commandId = `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    await createCommandEntry({
      id: commandId,
      command: rawCommand,
      status: 'Pending',
      assignedAgentId: resolvedAgentId,
      assignedAgentName: agentCfg?.name || resolvedAgentId,
      provider: agentCfg?.provider || 'gemini',
      executionTimeMs: 0,
      response: '',
      createdAt: now,
      updatedAt: now,
    });

    await updateCommandEntry(commandId, { status: 'Running' });

    const result = await runAgentBrain(resolvedAgentId, taskPrompt || rawCommand);
    const executionTimeMs = Date.now() - startTime;

    const updatedEntry = await updateCommandEntry(commandId, {
      status: result.ok ? 'Completed' : 'Failed',
      provider: result.provider,
      model: result.model,
      executionTimeMs,
      response: result.output || '',
      error: result.error,
    });

    await appendLog(
      `AGENT:${resolvedAgentId}`,
      result.ok
        ? `Completed via ${result.provider} (${result.model}) in ${executionTimeMs}ms, tokens=${result.tokensUsed}`
        : `Failed in ${executionTimeMs}ms: ${result.error}`
    );

    return NextResponse.json({
      ...result,
      executionTimeMs,
      assignedAgentId: resolvedAgentId,
      assignedAgentName: agentCfg?.name || resolvedAgentId,
      commandEntry: updatedEntry,
    });
  } catch (error) {
    const executionTimeMs = Date.now() - startTime;
    if (commandId) {
      updateCommandEntry(commandId, {
        status: 'Failed',
        executionTimeMs,
        error: String(error),
      });
    }
    return NextResponse.json({ ok: false, error: String(error), executionTimeMs }, { status: 500 });
  }
}
