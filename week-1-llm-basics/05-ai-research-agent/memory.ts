import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ModelMessage } from 'ai';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbDir = resolve(__dirname, 'data');
mkdirSync(dbDir, { recursive: true });

const db = new DatabaseSync(resolve(dbDir, 'agent-memory.sqlite'));

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    message_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS app_state (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

export function getOrCreateSessionId(): string {
  const row = db.prepare("SELECT value FROM app_state WHERE key = 'active_session_id'").get() as
    { value: string } | undefined;

  if (row) {
    return row.value;
  }

  const newId = randomUUID();
  db.prepare("INSERT INTO app_state (key, value) VALUES ('active_session_id', ?)").run(newId);
  return newId;
}

export function setSessionId(newId: string): void {
  db.prepare(
    "INSERT INTO app_state (key, value) VALUES ('active_session_id', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
  ).run(newId);
}

export function saveMessages(sessionId: string, messages: ModelMessage[]): void {
  const insert = db.prepare('INSERT INTO messages (session_id, message_json) VALUES (?, ?)');

  for (const msg of messages) {
    insert.run(sessionId, JSON.stringify(msg));
  }
}

export function getHistory(sessionId: string, limit = 10): ModelMessage[] {
  const rows = db
    .prepare('SELECT message_json FROM messages WHERE session_id = ? ORDER BY id DESC LIMIT ?')
    .all(sessionId, limit) as Array<{ message_json: string }>;

  return rows.reverse().map((row) => JSON.parse(row.message_json) as ModelMessage);
}

export function clearHistory(sessionId: string): void {
  db.prepare('DELETE FROM messages WHERE session_id = ?').run(sessionId);
}
