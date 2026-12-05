import {
  AIAgent,
  AgentTask,
  CommandHistoryEntry,
  CommandStatus,
  HQDatabase,
} from './types';
import { INITIAL_DB } from './seed';
import { getSupabaseClient } from './supabase';

const MEMORY_KEY = 'hq_state';

function mapAgentFromRow(row: Record<string, unknown>): AIAgent {
  return {
    id: String(row.id),
    departmentId: String(row.department_id ?? ''),
    departmentName: String(row.department_name ?? ''),
    name: String(row.name ?? ''),
    roleTitle: String(row.role_title ?? ''),
    avatar: String(row.avatar ?? ''),
    jobDescription: String(row.job_description ?? ''),
    responsibilities: (row.responsibilities as string[]) ?? [],
    skills: (row.skills as string[]) ?? [],
    systemInstruction: String(row.system_instruction ?? ''),
    status: (row.status as AIAgent['status']) ?? 'online',
    kpiTarget: String(row.kpi_target ?? ''),
    kpiScore: Number(row.kpi_score ?? 0),
    tasksCompleted: Number(row.tasks_completed ?? 0),
    activeTask: (row.active_task as string | null) ?? null,
    workHistory: (row.work_history as AIAgent['workHistory']) ?? [],
    latestReportToGM: String(row.latest_report_to_gm ?? ''),
  };
}

function mapAgentToRow(agent: AIAgent) {
  return {
    id: agent.id,
    department_id: agent.departmentId,
    department_name: agent.departmentName,
    name: agent.name,
    role_title: agent.roleTitle,
    avatar: agent.avatar,
    job_description: agent.jobDescription,
    responsibilities: agent.responsibilities,
    skills: agent.skills,
    system_instruction: agent.systemInstruction,
    status: agent.status,
    kpi_target: agent.kpiTarget,
    kpi_score: agent.kpiScore,
    tasks_completed: agent.tasksCompleted,
    active_task: agent.activeTask,
    work_history: agent.workHistory,
    latest_report_to_gm: agent.latestReportToGM,
  };
}

function mapTaskFromRow(row: Record<string, unknown>): AgentTask {
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    assignedAgentIds: (row.assigned_agent_ids as string[]) ?? [],
    departmentId: String(row.department_id ?? ''),
    priority: (row.priority as AgentTask['priority']) ?? 'medium',
    status: (row.status as AgentTask['status']) ?? 'pending',
    executionMode: (row.execution_mode as AgentTask['executionMode']) ?? 'sequential',
    logs: (row.logs as AgentTask['logs']) ?? [],
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function mapTaskToRow(task: AgentTask) {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    assigned_agent_ids: task.assignedAgentIds,
    department_id: task.departmentId,
    priority: task.priority,
    status: task.status,
    execution_mode: task.executionMode,
    logs: task.logs,
    created_at: task.createdAt,
    updated_at: task.updatedAt,
  };
}

function mapCommandFromRow(row: Record<string, unknown>): CommandHistoryEntry {
  return {
    id: String(row.id),
    command: String(row.command ?? ''),
    status: (row.status as CommandStatus) ?? 'Pending',
    assignedAgentId: String(row.assigned_agent_id ?? 'gm-ai'),
    assignedAgentName: String(row.assigned_agent_name ?? 'General Manager AI'),
    provider: String(row.provider ?? 'gemini'),
    model: row.model ? String(row.model) : undefined,
    executionTimeMs: Number(row.execution_time_ms ?? 0),
    response: String(row.response ?? ''),
    error: row.error ? String(row.error) : undefined,
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

export async function loadData(): Promise<HQDatabase> {
  try {
    const supabase = getSupabaseClient();

    const [memoryRes, agentsRes, tasksRes, commandsRes, logsRes] = await Promise.all([
      supabase.from('company_memory').select('value').eq('key', MEMORY_KEY).maybeSingle(),
      supabase.from('agents').select('*'),
      supabase.from('tasks').select('*').order('created_at', { ascending: false }),
      supabase.from('command_logs').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('agent_messages').select('*').order('timestamp', { ascending: false }).limit(100),
    ]);

    const memoryVal = (memoryRes.data?.value as Partial<HQDatabase> | undefined) ?? null;

    if (!memoryVal) {
      await saveData(INITIAL_DB);
      return INITIAL_DB;
    }

    const agents =
      agentsRes.data && agentsRes.data.length > 0
        ? agentsRes.data.map((r) => mapAgentFromRow(r as Record<string, unknown>))
        : INITIAL_DB.agents;

    const tasks =
      tasksRes.data && tasksRes.data.length > 0
        ? tasksRes.data.map((r) => mapTaskFromRow(r as Record<string, unknown>))
        : INITIAL_DB.tasks;

    const commandHistory =
      commandsRes.data?.map((r) => mapCommandFromRow(r as Record<string, unknown>)) ?? [];

    const systemLogs =
      logsRes.data?.map((r) => ({
        id: String((r as Record<string, unknown>).id),
        actor: String((r as Record<string, unknown>).actor ?? ''),
        action: String((r as Record<string, unknown>).action ?? ''),
        timestamp: String((r as Record<string, unknown>).timestamp ?? ''),
      })) ?? INITIAL_DB.systemLogs;

    return {
      siteConfig: memoryVal.siteConfig ?? INITIAL_DB.siteConfig,
      departments: memoryVal.departments ?? INITIAL_DB.departments,
      agents,
      tasks,
      ideas: memoryVal.ideas ?? INITIAL_DB.ideas,
      projects: memoryVal.projects ?? INITIAL_DB.projects,
      characters: memoryVal.characters ?? INITIAL_DB.characters,
      transactions: memoryVal.transactions ?? INITIAL_DB.transactions,
      integrations: memoryVal.integrations ?? INITIAL_DB.integrations,
      approvals: memoryVal.approvals ?? INITIAL_DB.approvals,
      gmCommands: memoryVal.gmCommands ?? INITIAL_DB.gmCommands,
      commandHistory,
      systemLogs,
    };
  } catch (err) {
    console.error('Supabase loadData error:', err);
    return INITIAL_DB;
  }
}

export async function saveData(data: HQDatabase): Promise<void> {
  const supabase = getSupabaseClient();

  const memoryPayload = {
    siteConfig: data.siteConfig,
    departments: data.departments,
    ideas: data.ideas,
    projects: data.projects,
    characters: data.characters,
    transactions: data.transactions,
    integrations: data.integrations,
    approvals: data.approvals,
    gmCommands: data.gmCommands,
  };

  await Promise.all([
    supabase.from('company_memory').upsert({
      key: MEMORY_KEY,
      value: memoryPayload,
      updated_at: new Date().toISOString(),
    }),
    data.agents.length > 0
      ? supabase.from('agents').upsert(data.agents.map(mapAgentToRow))
      : Promise.resolve(),
    data.tasks.length > 0
      ? supabase.from('tasks').upsert(data.tasks.map(mapTaskToRow))
      : Promise.resolve(),
  ]);
}

export async function appendLog(actor: string, action: string): Promise<void> {
  try {
    const supabase = getSupabaseClient();
    await supabase.from('agent_messages').insert({
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actor,
      action,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Supabase appendLog error:', err);
  }
}

export async function createCommandEntry(entry: CommandHistoryEntry): Promise<CommandHistoryEntry> {
  try {
    const supabase = getSupabaseClient();
    await supabase.from('command_logs').insert({
      id: entry.id,
      command: entry.command,
      status: entry.status,
      assigned_agent_id: entry.assignedAgentId,
      assigned_agent_name: entry.assignedAgentName,
      provider: entry.provider,
      model: entry.model ?? null,
      execution_time_ms: entry.executionTimeMs,
      response: entry.response,
      error: entry.error ?? null,
      created_at: entry.createdAt,
      updated_at: entry.updatedAt,
    });
  } catch (err) {
    console.error('Supabase createCommandEntry error:', err);
  }
  return entry;
}

export async function updateCommandEntry(
  id: string,
  patch: Partial<CommandHistoryEntry>
): Promise<CommandHistoryEntry | null> {
  try {
    const supabase = getSupabaseClient();
    const updatePayload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.status !== undefined) updatePayload.status = patch.status;
    if (patch.provider !== undefined) updatePayload.provider = patch.provider;
    if (patch.model !== undefined) updatePayload.model = patch.model;
    if (patch.executionTimeMs !== undefined) updatePayload.execution_time_ms = patch.executionTimeMs;
    if (patch.response !== undefined) updatePayload.response = patch.response;
    if (patch.error !== undefined) updatePayload.error = patch.error;

    const { data } = await supabase
      .from('command_logs')
      .update(updatePayload)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    return data ? mapCommandFromRow(data as Record<string, unknown>) : null;
  } catch (err) {
    console.error('Supabase updateCommandEntry error:', err);
    return null;
  }
}

// Backward-compatible async aliases
export const readDB = loadData;
export const writeDB = saveData;
