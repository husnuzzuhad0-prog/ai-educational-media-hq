import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';
import { AgentTask } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { command } = await request.json();
    if (!command || typeof command !== 'string') {
      return NextResponse.json({ ok: false, error: 'Command is required' }, { status: 400 });
    }

    const db = await readDB();
    const lower = command.toLowerCase();

    // Determine relevant departments & agents based on CEO command
    const createdTasks: AgentTask[] = [];
    const now = new Date().toISOString();

    if (lower.includes('tren') || lower.includes('riset') || lower.includes('ide')) {
      createdTasks.push({
        id: `task-${Date.now()}-1`,
        title: `Riset Tren: ${command.slice(0, 60)}`,
        description: `Instruksi CEO: ${command}`,
        assignedAgentIds: ['agent-1', 'agent-2'],
        departmentId: 'dept-1',
        priority: 'high',
        status: 'in_progress',
        executionMode: 'sequential',
        createdAt: now,
        updatedAt: now,
        logs: [{ timestamp: now, level: 'info', message: 'Ditugaskan oleh General Manager AI.' }],
      });
    }

    if (lower.includes('kalender') || lower.includes('kurikulum') || lower.includes('rencana')) {
      createdTasks.push({
        id: `task-${Date.now()}-2`,
        title: `Perencanaan Kurikulum & Kalender: ${command.slice(0, 50)}`,
        description: `Instruksi CEO: ${command}`,
        assignedAgentIds: ['agent-3', 'agent-4'],
        departmentId: 'dept-2',
        priority: 'high',
        status: 'pending',
        executionMode: 'sequential',
        createdAt: now,
        updatedAt: now,
        logs: [{ timestamp: now, level: 'info', message: 'Menunggu hasil riset tren.' }],
      });
    }

    if (createdTasks.length === 0) {
      createdTasks.push({
        id: `task-${Date.now()}-gen`,
        title: `Eksekusi Operasional: ${command.slice(0, 60)}`,
        description: `Instruksi CEO: ${command}`,
        assignedAgentIds: ['agent-5', 'agent-6', 'agent-13', 'agent-18'],
        departmentId: 'dept-3',
        priority: 'high',
        status: 'in_progress',
        executionMode: 'parallel',
        createdAt: now,
        updatedAt: now,
        logs: [{ timestamp: now, level: 'info', message: 'Dieksekusi secara paralel oleh General Manager AI.' }],
      });
    }

    db.tasks.unshift(...createdTasks);

    const responseText = `Perintah CEO diterima. General Manager AI telah memecah instruksi menjadi ${createdTasks.length} paket pekerjaan terstruktur dan menugaskannya ke departemen terkait (${createdTasks.map((t) => t.title).join('; ')}). Seluruh progres dapat dipantau secara real-time di Task Management & Production Pipeline.`;

    db.gmCommands.unshift({
      id: `cmd-${Date.now()}`,
      command,
      response: responseText,
      timestamp: now,
    });

    db.systemLogs.unshift({
      id: `log-${Date.now()}`,
      actor: 'GENERAL MANAGER AI',
      action: `Orchestrated ${createdTasks.length} tasks from CEO command.`,
      timestamp: now,
    });

    await writeDB(db);
    return NextResponse.json({ ok: true, response: responseText, tasks: createdTasks });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}
