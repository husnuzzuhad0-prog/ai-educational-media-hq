import fs from 'fs';
import path from 'path';
import { CommandHistoryEntry, HQDatabase } from './types';
import { INITIAL_DB } from './seed';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'hq-database.json');

export function readDB(): HQDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), 'utf-8');
    return INITIAL_DB;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as HQDatabase;
    if (!Array.isArray(parsed.commandHistory)) {
      parsed.commandHistory = [];
    }
    return parsed;
  } catch {
    fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), 'utf-8');
    return INITIAL_DB;
  }
}

export function writeDB(data: HQDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

export function appendLog(actor: string, action: string): void {
  const db = readDB();
  db.systemLogs.unshift({
    id: `log-${Date.now()}`,
    actor,
    action,
    timestamp: new Date().toISOString(),
  });
  if (db.systemLogs.length > 100) {
    db.systemLogs = db.systemLogs.slice(0, 100);
  }
  writeDB(db);
}

export function createCommandEntry(entry: CommandHistoryEntry): CommandHistoryEntry {
  const db = readDB();
  db.commandHistory.unshift(entry);
  if (db.commandHistory.length > 100) {
    db.commandHistory = db.commandHistory.slice(0, 100);
  }
  writeDB(db);
  return entry;
}

export function updateCommandEntry(
  id: string,
  patch: Partial<CommandHistoryEntry>
): CommandHistoryEntry | null {
  const db = readDB();
  const idx = db.commandHistory.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  db.commandHistory[idx] = {
    ...db.commandHistory[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  writeDB(db);
  return db.commandHistory[idx];
}
