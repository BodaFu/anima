import { getDatabase } from '../database.js'
import { nanoid } from 'nanoid'
import type {
  EpisodicMemory,
  EpisodicMemoryInput,
  NarrativeMemory,
  SemanticMemory,
  SemanticMemoryInput,
} from '../../core/types.js'

// ---- 情节记忆 ----

function rowToEpisodic(row: Record<string, unknown>): EpisodicMemory {
  return {
    id: row.id as string,
    userId: row.user_id as string | null,
    summary: row.summary as string,
    emotionalColor: JSON.parse((row.emotional_color as string) || '{}'),
    significance: row.significance as number,
    tags: JSON.parse((row.tags as string) || '[]'),
    createdAt: row.created_at as string,
    lastRecalled: row.last_recalled as string | null,
  }
}

export function addEpisodicMemory(input: EpisodicMemoryInput): EpisodicMemory {
  const db = getDatabase()
  const id = nanoid()
  const now = new Date().toISOString()

  db.prepare(`
    INSERT INTO episodic_memories (id, user_id, summary, emotional_color, significance, tags, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.userId ?? null,
    input.summary,
    JSON.stringify(input.emotionalColor ?? {}),
    input.significance ?? 50,
    JSON.stringify(input.tags ?? []),
    now,
  )

  return getEpisodicMemory(id)!
}

export function getEpisodicMemory(id: string): EpisodicMemory | null {
  const db = getDatabase()
  const row = db.prepare('SELECT * FROM episodic_memories WHERE id = ?').get(id) as Record<string, unknown> | undefined
  return row ? rowToEpisodic(row) : null
}

export function recallEpisodicMemory(id: string): EpisodicMemory | null {
  const db = getDatabase()
  const now = new Date().toISOString()
  db.prepare('UPDATE episodic_memories SET last_recalled = ?, significance = MIN(100, significance + 5) WHERE id = ?')
    .run(now, id)
  return getEpisodicMemory(id)
}

export function getEpisodicMemoriesByUser(userId: string, limit = 20): EpisodicMemory[] {
  const db = getDatabase()
  const rows = db.prepare(
    'SELECT * FROM episodic_memories WHERE user_id = ? ORDER BY significance DESC, created_at DESC LIMIT ?',
  ).all(userId, limit) as Array<Record<string, unknown>>
  return rows.map(rowToEpisodic)
}

export function searchEpisodicMemories(query: string, limit = 10): EpisodicMemory[] {
  const db = getDatabase()
  const rows = db.prepare(
    'SELECT * FROM episodic_memories WHERE summary LIKE ? ORDER BY significance DESC LIMIT ?',
  ).all(`%${query}%`, limit) as Array<Record<string, unknown>>
  return rows.map(rowToEpisodic)
}

export function getEpisodicMemoriesAboveSignificance(threshold: number): EpisodicMemory[] {
  const db = getDatabase()
  const rows = db.prepare(
    'SELECT * FROM episodic_memories WHERE significance >= ? ORDER BY significance DESC',
  ).all(threshold) as Array<Record<string, unknown>>
  return rows.map(rowToEpisodic)
}

export function decayEpisodicSignificance(decayAmount: number, minThreshold: number): number {
  const db = getDatabase()
  const result = db.prepare(`
    UPDATE episodic_memories
    SET significance = MAX(1, significance - ?)
    WHERE significance > ? AND last_recalled IS NULL OR last_recalled < datetime('now', '-7 days')
  `).run(decayAmount, minThreshold)
  return result.changes
}

export function archiveStaleMemories(threshold: number): number {
  const db = getDatabase()
  const result = db.prepare('DELETE FROM episodic_memories WHERE significance <= ?').run(threshold)
  return result.changes
}

// ---- 叙事记忆 ----

function rowToNarrative(row: Record<string, unknown>): NarrativeMemory {
  return {
    id: row.id as string,
    story: row.story as string,
    relatedEpisodes: JSON.parse((row.related_episodes as string) || '[]'),
    theme: row.theme as string,
    emotionalSignificance: row.emotional_significance as number,
    createdAt: row.created_at as string,
  }
}

export function addNarrativeMemory(memory: Omit<NarrativeMemory, 'id' | 'createdAt'>): NarrativeMemory {
  const db = getDatabase()
  const id = nanoid()
  const now = new Date().toISOString()

  db.prepare(`
    INSERT INTO narrative_memories (id, story, related_episodes, theme, emotional_significance, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, memory.story, JSON.stringify(memory.relatedEpisodes), memory.theme, memory.emotionalSignificance, now)

  return { id, createdAt: now, ...memory }
}

export function getAllNarrativeMemories(): NarrativeMemory[] {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM narrative_memories ORDER BY emotional_significance DESC').all() as Array<Record<string, unknown>>
  return rows.map(rowToNarrative)
}

export function searchNarrativeMemories(query: string, limit = 5): NarrativeMemory[] {
  const db = getDatabase()
  const rows = db.prepare(
    'SELECT * FROM narrative_memories WHERE story LIKE ? OR theme LIKE ? ORDER BY emotional_significance DESC LIMIT ?',
  ).all(`%${query}%`, `%${query}%`, limit) as Array<Record<string, unknown>>
  return rows.map(rowToNarrative)
}

// ---- 语义记忆 ----

function rowToSemantic(row: Record<string, unknown>): SemanticMemory {
  return {
    id: row.id as string,
    fact: row.fact as string,
    confidence: row.confidence as number,
    source: row.source as SemanticMemory['source'],
    firstKnown: row.first_known as string,
    lastConfirmed: row.last_confirmed as string,
  }
}

export function addSemanticMemory(input: SemanticMemoryInput): SemanticMemory {
  const db = getDatabase()
  const id = nanoid()
  const now = new Date().toISOString()

  db.prepare(`
    INSERT INTO semantic_memories (id, fact, confidence, source, first_known, last_confirmed)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, input.fact, input.confidence ?? 70, input.source ?? 'stated', now, now)

  return { id, fact: input.fact, confidence: input.confidence ?? 70, source: input.source ?? 'stated', firstKnown: now, lastConfirmed: now }
}

export function confirmSemanticMemory(id: string, newConfidence?: number): void {
  const db = getDatabase()
  const now = new Date().toISOString()
  if (newConfidence !== undefined) {
    db.prepare('UPDATE semantic_memories SET confidence = ?, last_confirmed = ? WHERE id = ?')
      .run(Math.max(1, Math.min(100, newConfidence)), now, id)
  } else {
    db.prepare('UPDATE semantic_memories SET confidence = MIN(100, confidence + 5), last_confirmed = ? WHERE id = ?')
      .run(now, id)
  }
}

export function searchSemanticMemories(query: string, limit = 10): SemanticMemory[] {
  const db = getDatabase()
  const rows = db.prepare(
    'SELECT * FROM semantic_memories WHERE fact LIKE ? ORDER BY confidence DESC LIMIT ?',
  ).all(`%${query}%`, limit) as Array<Record<string, unknown>>
  return rows.map(rowToSemantic)
}

export function getAllSemanticMemories(): SemanticMemory[] {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM semantic_memories ORDER BY confidence DESC').all() as Array<Record<string, unknown>>
  return rows.map(rowToSemantic)
}
