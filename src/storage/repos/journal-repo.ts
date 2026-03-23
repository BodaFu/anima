import { getDatabase } from '../database.js'
import { nanoid } from 'nanoid'
import type { InnerJournal, JournalType, Habit, Belief } from '../../core/types.js'

// ---- 内心日记 ----

function rowToJournal(row: Record<string, unknown>): InnerJournal {
  return {
    id: row.id as string,
    type: row.type as JournalType,
    content: row.content as string,
    triggers: JSON.parse((row.triggers as string) || '[]'),
    createdAt: row.created_at as string,
  }
}

export function addJournal(type: JournalType, content: string, triggers: string[] = []): InnerJournal {
  const db = getDatabase()
  const id = nanoid()
  const now = new Date().toISOString()

  db.prepare('INSERT INTO inner_journal (id, type, content, triggers, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(id, type, content, JSON.stringify(triggers), now)

  return { id, type, content, triggers, createdAt: now }
}

export function getLatestJournals(type?: JournalType, limit = 5): InnerJournal[] {
  const db = getDatabase()
  const sql = type
    ? 'SELECT * FROM inner_journal WHERE type = ? ORDER BY created_at DESC LIMIT ?'
    : 'SELECT * FROM inner_journal ORDER BY created_at DESC LIMIT ?'
  const args = type ? [type, limit] : [limit]
  const rows = db.prepare(sql).all(...args) as Array<Record<string, unknown>>
  return rows.map(rowToJournal)
}

// ---- 习惯 ----

function rowToHabit(row: Record<string, unknown>): Habit {
  return {
    id: row.id as string,
    description: row.description as string,
    strength: row.strength as number,
    confirmations: row.confirmations as number,
    firstObserved: row.first_observed as string,
    lastConfirmed: row.last_confirmed as string,
  }
}

export function upsertHabit(id: string, description: string): Habit {
  const db = getDatabase()
  const now = new Date().toISOString()

  db.prepare(`
    INSERT INTO habits (id, description, strength, confirmations, first_observed, last_confirmed)
    VALUES (?, ?, 10, 1, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      strength = MIN(100, strength + 5),
      confirmations = confirmations + 1,
      last_confirmed = excluded.last_confirmed
  `).run(id, description, now, now)

  const row = db.prepare('SELECT * FROM habits WHERE id = ?').get(id) as Record<string, unknown>
  return rowToHabit(row)
}

export function getAllHabits(): Habit[] {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM habits ORDER BY strength DESC').all() as Array<Record<string, unknown>>
  return rows.map(rowToHabit)
}

// ---- 信念 ----

function rowToBelief(row: Record<string, unknown>): Belief {
  return {
    id: row.id as string,
    content: row.content as string,
    confidence: row.confidence as number,
    formedFrom: row.formed_from as string | null,
    createdAt: row.created_at as string,
  }
}

export function addBelief(content: string, confidence: number, formedFrom?: string): Belief {
  const db = getDatabase()
  const id = nanoid()
  const now = new Date().toISOString()

  db.prepare('INSERT INTO beliefs (id, content, confidence, formed_from, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(id, content, confidence, formedFrom ?? null, now)

  return { id, content, confidence, formedFrom: formedFrom ?? null, createdAt: now }
}

export function getAllBeliefs(): Belief[] {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM beliefs ORDER BY confidence DESC').all() as Array<Record<string, unknown>>
  return rows.map(rowToBelief)
}

// ---- 心跳状态 ----

export function getHeartbeatState(key: string): string | null {
  const db = getDatabase()
  const row = db.prepare('SELECT value FROM heartbeat_state WHERE key = ?').get(key) as { value: string } | undefined
  return row?.value ?? null
}

export function setHeartbeatState(key: string, value: string): void {
  const db = getDatabase()
  db.prepare(`
    INSERT INTO heartbeat_state (key, value, updated_at) VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(key, value)
}
