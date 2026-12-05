import { NextResponse } from 'next/server';
import { readDB, writeDB, appendLog } from '@/lib/db';
import { HQDatabase } from '@/lib/types';

export async function GET() {
  const db = await readDB();
  return NextResponse.json(db);
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const db = await readDB();
    const updated: HQDatabase = { ...db, ...body };
    await writeDB(updated);
    await appendLog('CEO / ADMIN', `Updated HQ database keys: ${Object.keys(body).join(', ')}`);
    return NextResponse.json({ ok: true, data: updated });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 400 });
  }
}
