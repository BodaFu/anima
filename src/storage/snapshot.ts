import fs from 'node:fs'
import path from 'node:path'
import { getDatabase } from './database.js'

const TABLES = [
  'identity',
  'emotion_state',
  'emotion_shifts',
  'relationships',
  'milestones',
  'episodic_memories',
  'narrative_memories',
  'semantic_memories',
  'habits',
  'beliefs',
  'inner_journal',
  'heartbeat_state',
]

export function exportSnapshot(outputPath: string): void {
  const db = getDatabase()
  const snapshot: Record<string, unknown[]> = {}

  for (const table of TABLES) {
    snapshot[table] = db.prepare(`SELECT * FROM ${table}`).all()
  }

  const dir = path.dirname(outputPath)
  if (dir) fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(outputPath, JSON.stringify(snapshot, null, 2), 'utf-8')
}

export function importSnapshot(inputPath: string): void {
  const db = getDatabase()
  const raw = fs.readFileSync(inputPath, 'utf-8')
  const snapshot = JSON.parse(raw) as Record<string, Record<string, unknown>[]>

  db.exec('BEGIN TRANSACTION')
  try {
    for (const table of TABLES) {
      db.prepare(`DELETE FROM ${table}`).run()
    }

    for (const [table, rows] of Object.entries(snapshot)) {
      if (!TABLES.includes(table) || rows.length === 0) continue
      const columns = Object.keys(rows[0])
      const placeholders = columns.map(() => '?').join(', ')
      const stmt = db.prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`)
      for (const row of rows) {
        stmt.run(...columns.map((c) => row[c] ?? null))
      }
    }

    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}
