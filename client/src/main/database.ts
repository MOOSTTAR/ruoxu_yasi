import initSqlJs, { Database as SqlJsDatabase } from 'sql.js'
import { app } from 'electron'
import { join } from 'path'
import fs from 'fs'

let db: SqlJsDatabase | null = null
const DB_FILENAME = 'ruoxu-ielts.db'

export async function initDatabase(): Promise<void> {
  const userDataPath = app.getPath('userData')
  const dbDir = join(userDataPath, 'data')
  if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true })
  const dbPath = join(dbDir, DB_FILENAME)
  const SQL = await initSqlJs()
  if (fs.existsSync(dbPath)) { const buffer = fs.readFileSync(dbPath); db = new SQL.Database(buffer) }
  else { db = new SQL.Database() }
  db.run(`
    CREATE TABLE IF NOT EXISTS practice_record (id INTEGER PRIMARY KEY AUTOINCREMENT, module TEXT NOT NULL, part TEXT, question_type TEXT, question_id INTEGER, user_answer TEXT, is_correct INTEGER DEFAULT 0, score REAL DEFAULT 0, time_spent INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now','localtime')));
    CREATE TABLE IF NOT EXISTS wrong_question (id INTEGER PRIMARY KEY AUTOINCREMENT, practice_record_id INTEGER, question_id INTEGER, module TEXT NOT NULL, question_type TEXT, review_count INTEGER DEFAULT 0, mastered INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS vocabulary_categories (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, sort_order INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS vocabulary_words (id INTEGER PRIMARY KEY AUTOINCREMENT, category_id INTEGER NOT NULL, num INTEGER DEFAULT 0, english TEXT NOT NULL, phonetic TEXT, pos TEXT, chinese TEXT, mastery INTEGER DEFAULT 0, sort_order INTEGER DEFAULT 0, FOREIGN KEY (category_id) REFERENCES vocabulary_categories(id));
    CREATE TABLE IF NOT EXISTS mock_exam (id INTEGER PRIMARY KEY AUTOINCREMENT, exam_type TEXT NOT NULL, listening_score REAL, reading_score REAL, writing_score REAL, speaking_score REAL, overall_band REAL, created_at TEXT DEFAULT (datetime('now','localtime')));
    CREATE INDEX IF NOT EXISTS idx_vocab_category ON vocabulary_words(category_id);
    CREATE INDEX IF NOT EXISTS idx_vocab_english ON vocabulary_words(english);
  `)
  saveToDisk()
}
function saveToDisk(): void {
  if (!db) return
  const userDataPath = app.getPath('userData'); const dbDir = join(userDataPath, 'data')
  const dbPath = join(dbDir, DB_FILENAME); const buffer = db.export()
  fs.writeFileSync(dbPath, Buffer.from(buffer))
}
export function getDatabase(): SqlJsDatabase { if (!db) throw new Error('Database not initialized'); return db }
export function queryAll(sql: string, params?: unknown[]): Record<string, unknown>[] {
  const database = getDatabase(); const stmt = database.prepare(sql)
  if (params) stmt.bind(params); const results: Record<string, unknown>[] = []
  while (stmt.step()) results.push(stmt.getAsObject()); stmt.free(); return results
}
export function queryOne(sql: string, params?: unknown[]): Record<string, unknown> | null { const results = queryAll(sql, params); return results.length > 0 ? results[0] : null }
export function execute(sql: string, params?: unknown[]): { lastId: number; changes: number } {
  const database = getDatabase()
  if (params) database.run(sql, params); else database.run(sql)
  const lastId = queryOne('SELECT last_insert_rowid() as id')?.id as number || 0
  saveToDisk(); return { lastId, changes: database.getRowsModified() }
}
export function saveDatabase(): void { saveToDisk() }
