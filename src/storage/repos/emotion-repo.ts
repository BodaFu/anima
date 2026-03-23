import { getDatabase } from '../database.js'
import type { EmotionVector, EmotionState, EmotionShift, EmotionDimension } from '../../core/types.js'

export function getEmotionState(): EmotionState {
  const db = getDatabase()
  let row = db.prepare('SELECT * FROM emotion_state WHERE id = 1').get() as Record<string, unknown> | undefined

  if (!row) {
    const now = new Date().toISOString()
    db.prepare(`
      INSERT INTO emotion_state (id, joy, energy, connection, curiosity, confidence, tension, updated_at)
      VALUES (1, 50, 50, 50, 50, 50, 30, ?)
    `).run(now)
    row = db.prepare('SELECT * FROM emotion_state WHERE id = 1').get() as Record<string, unknown>
  }

  return {
    current: {
      joy: row.joy as number,
      energy: row.energy as number,
      connection: row.connection as number,
      curiosity: row.curiosity as number,
      confidence: row.confidence as number,
      tension: row.tension as number,
    },
    updatedAt: row.updated_at as string,
  }
}

export function updateEmotionState(vector: EmotionVector): void {
  const db = getDatabase()
  const now = new Date().toISOString()
  db.prepare(`
    UPDATE emotion_state SET
      joy = ?, energy = ?, connection = ?, curiosity = ?, confidence = ?, tension = ?,
      updated_at = ?
    WHERE id = 1
  `).run(vector.joy, vector.energy, vector.connection, vector.curiosity, vector.confidence, vector.tension, now)
}

export function recordEmotionShift(shift: Omit<EmotionShift, 'id'>): void {
  const db = getDatabase()
  db.prepare(`
    INSERT INTO emotion_shifts (dimension, old_value, new_value, delta, cause, timestamp)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(shift.dimension, shift.oldValue, shift.newValue, shift.delta, shift.cause, shift.timestamp)
}

export function getRecentShifts(limit = 20): EmotionShift[] {
  const db = getDatabase()
  const rows = db.prepare(
    'SELECT * FROM emotion_shifts ORDER BY timestamp DESC LIMIT ?',
  ).all(limit) as Array<Record<string, unknown>>

  return rows.map((r) => ({
    id: r.id as number,
    dimension: r.dimension as EmotionDimension,
    oldValue: r.old_value as number,
    newValue: r.new_value as number,
    delta: r.delta as number,
    cause: r.cause as string,
    timestamp: r.timestamp as string,
  }))
}

export function getShiftsSince(since: string, dimension?: EmotionDimension): EmotionShift[] {
  const db = getDatabase()
  const sql = dimension
    ? 'SELECT * FROM emotion_shifts WHERE timestamp >= ? AND dimension = ? ORDER BY timestamp ASC'
    : 'SELECT * FROM emotion_shifts WHERE timestamp >= ? ORDER BY timestamp ASC'
  const args = dimension ? [since, dimension] : [since]
  const rows = db.prepare(sql).all(...args) as Array<Record<string, unknown>>

  return rows.map((r) => ({
    id: r.id as number,
    dimension: r.dimension as EmotionDimension,
    oldValue: r.old_value as number,
    newValue: r.new_value as number,
    delta: r.delta as number,
    cause: r.cause as string,
    timestamp: r.timestamp as string,
  }))
}
