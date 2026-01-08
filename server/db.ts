import Database from 'better-sqlite3';
import { join } from 'path';
import { ClipboardItemData, ClipboardType } from '../types.js';

const dbPath = join(process.cwd(), 'clipboard.db');
const db = new Database(dbPath);

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS clipboard_items (
    id TEXT PRIMARY KEY,
    content TEXT NOT NULL,
    type TEXT NOT NULL,
    pinned INTEGER NOT NULL DEFAULT 0,
    timestamp INTEGER NOT NULL
  );
  
  CREATE INDEX IF NOT EXISTS idx_timestamp ON clipboard_items(timestamp DESC);
  CREATE INDEX IF NOT EXISTS idx_pinned ON clipboard_items(pinned);
  CREATE INDEX IF NOT EXISTS idx_type ON clipboard_items(type);
`);

function classifyContent(content: string): ClipboardType {
  const trimmed = content.trim();
  if (/(ghp_|sk_|pk_|key-|password|secret|hunter2)/i.test(trimmed)) return 'credentials';
  if (/^https?:\/\/[^\s$.?#].[^\s]*$/i.test(trimmed)) return 'url';
  if (/^(sudo|apt|docker|git|npm|yarn|export )/.test(trimmed)) return 'command';
  if (/[{};]/.test(trimmed) && /(const|let|function|import)/.test(trimmed)) return 'code';
  return trimmed.split(' ').length > 3 ? 'text' : 'other';
}

const insertStmt = db.prepare(`
  INSERT INTO clipboard_items (id, content, type, pinned, timestamp)
  VALUES (?, ?, ?, ?, ?)
`);

const getAllStmt = db.prepare(`
  SELECT * FROM clipboard_items
  ORDER BY pinned DESC, timestamp DESC
`);

const getByIdStmt = db.prepare(`
  SELECT * FROM clipboard_items WHERE id = ?
`);

const updatePinStmt = db.prepare(`
  UPDATE clipboard_items SET pinned = ? WHERE id = ?
`);

const deleteStmt = db.prepare(`
  DELETE FROM clipboard_items WHERE id = ?
`);

const clearAllStmt = db.prepare(`
  DELETE FROM clipboard_items
`);

export function addClipboardItem(content: string): ClipboardItemData {
  const id = crypto.randomUUID();
  const type = classifyContent(content);
  const timestamp = Date.now();
  
  insertStmt.run(id, content, type, 0, timestamp);
  
  return {
    id,
    content,
    type,
    pinned: false,
    timestamp,
  };
}

export function getAllItems(): ClipboardItemData[] {
  const rows = getAllStmt.all() as any[];
  return rows.map(row => ({
    id: row.id,
    content: row.content,
    type: row.type as ClipboardType,
    pinned: Boolean(row.pinned),
    timestamp: row.timestamp,
  }));
}

export function getItemById(id: string): ClipboardItemData | null {
  const row = getByIdStmt.get(id) as any;
  if (!row) return null;
  return {
    id: row.id,
    content: row.content,
    type: row.type as ClipboardType,
    pinned: Boolean(row.pinned),
    timestamp: row.timestamp,
  };
}

export function togglePin(id: string): boolean {
  const item = getItemById(id);
  if (!item) return false;
  const newPinned = !item.pinned;
  updatePinStmt.run(newPinned ? 1 : 0, id);
  return newPinned;
}

export function deleteItem(id: string): boolean {
  const result = deleteStmt.run(id);
  return result.changes > 0;
}

export function clearAll(): void {
  clearAllStmt.run();
}

export default db;
