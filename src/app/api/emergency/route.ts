import { NextResponse } from 'next/server';
import { readDB, writeDB, appendLog } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { action } = await request.json();
    const db = await readDB();
    const now = new Date().toISOString();

    if (action === 'pause_automation') {
      db.agents = db.agents.map((a) => (a.status === 'working' ? { ...a, status: 'waiting' } : a));
      await appendLog('CEO EMERGENCY CONTROL', 'Paused all automation.');
    } else if (action === 'resume_automation') {
      db.agents = db.agents.map((a) => (a.status === 'waiting' ? { ...a, status: 'online' } : a));
      await appendLog('CEO EMERGENCY CONTROL', 'Resumed automation.');
    } else if (action === 'stop_production') {
      db.tasks = db.tasks.map((t) => (t.status === 'in_progress' ? { ...t, status: 'pending', updatedAt: now } : t));
      await appendLog('CEO EMERGENCY CONTROL', 'Stopped active production tasks.');
    } else if (action === 'disable_publishing') {
      db.approvals = db.approvals.map((app) =>
        app.status === 'pending' ? { ...app, status: 'rejected', notes: 'Disabled by CEO Emergency Control' } : app
      );
      await appendLog('CEO EMERGENCY CONTROL', 'Disabled all pending publishing.');
    } else if (action === 'emergency_shutdown') {
      db.agents = db.agents.map((a) => ({ ...a, status: 'failed', activeTask: 'EMERGENCY SHUTDOWN' }));
      await appendLog('CEO EMERGENCY CONTROL', 'EMERGENCY SHUTDOWN triggered by CEO.');
    } else {
      return NextResponse.json({ ok: false, error: 'Unknown emergency action' }, { status: 400 });
    }

    await writeDB(db);
    return NextResponse.json({ ok: true, action, message: `Emergency action "${action}" executed and logged.` });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}
