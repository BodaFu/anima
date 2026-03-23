import { getDatabase } from '../database.js'
import type { Relationship, RelationshipInput, Milestone, InteractionPatterns } from '../../core/types.js'

function rowToRelationship(row: Record<string, unknown>): Relationship {
  return {
    id: row.id as string,
    displayName: row.display_name as string,
    depth: row.depth as number,
    trustDomains: JSON.parse((row.trust_domains as string) || '{}'),
    interactionPatterns: JSON.parse((row.interaction_patterns as string) || '{}'),
    lastInteraction: row.last_interaction as string | null,
    totalInteractions: row.total_interactions as number,
    firstMet: row.first_met as string,
    updatedAt: row.updated_at as string,
  }
}

export function getRelationship(id: string): Relationship | null {
  const db = getDatabase()
  const row = db.prepare('SELECT * FROM relationships WHERE id = ?').get(id) as Record<string, unknown> | undefined
  return row ? rowToRelationship(row) : null
}

export function getAllRelationships(): Relationship[] {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM relationships ORDER BY depth DESC').all() as Array<Record<string, unknown>>
  return rows.map(rowToRelationship)
}

export function upsertRelationship(input: RelationshipInput): Relationship {
  const db = getDatabase()
  const now = new Date().toISOString()

  db.prepare(`
    INSERT INTO relationships (id, display_name, depth, trust_domains, first_met, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      display_name = excluded.display_name,
      depth = COALESCE(excluded.depth, depth),
      trust_domains = excluded.trust_domains,
      updated_at = excluded.updated_at
  `).run(
    input.id,
    input.displayName,
    input.depth ?? 1,
    JSON.stringify(input.trustDomains ?? {}),
    now,
    now,
  )

  return getRelationship(input.id)!
}

export function updateRelationshipDepth(id: string, depth: number): void {
  const db = getDatabase()
  const clamped = Math.max(1, Math.min(100, Math.round(depth)))
  const now = new Date().toISOString()
  db.prepare('UPDATE relationships SET depth = ?, updated_at = ? WHERE id = ?').run(clamped, now, id)
}

export function updateRelationshipTrust(id: string, trustDomains: Record<string, number>): void {
  const db = getDatabase()
  const now = new Date().toISOString()
  db.prepare('UPDATE relationships SET trust_domains = ?, updated_at = ? WHERE id = ?')
    .run(JSON.stringify(trustDomains), now, id)
}

export function updateInteractionPatterns(id: string, patterns: InteractionPatterns): void {
  const db = getDatabase()
  const now = new Date().toISOString()
  db.prepare('UPDATE relationships SET interaction_patterns = ?, updated_at = ? WHERE id = ?')
    .run(JSON.stringify(patterns), now, id)
}

export function recordInteraction(id: string): void {
  const db = getDatabase()
  db.prepare(`
    UPDATE relationships SET
      total_interactions = total_interactions + 1,
      last_interaction = datetime('now'),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(id)
}

export function addMilestone(milestone: Omit<Milestone, 'id'>): Milestone {
  const db = getDatabase()
  const result = db.prepare(`
    INSERT INTO milestones (relationship_id, type, description, emotional_weight, timestamp)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    milestone.relationshipId,
    milestone.type,
    milestone.description,
    milestone.emotionalWeight,
    milestone.timestamp,
  )

  return { id: Number(result.lastInsertRowid), ...milestone }
}

export function getMilestones(relationshipId: string): Milestone[] {
  const db = getDatabase()
  const rows = db.prepare(
    'SELECT * FROM milestones WHERE relationship_id = ? ORDER BY timestamp DESC',
  ).all(relationshipId) as Array<Record<string, unknown>>

  return rows.map((r) => ({
    id: r.id as number,
    relationshipId: r.relationship_id as string,
    type: r.type as Milestone['type'],
    description: r.description as string,
    emotionalWeight: r.emotional_weight as number,
    timestamp: r.timestamp as string,
  }))
}

export function getRelationshipsWithoutInteractionSince(since: string): Relationship[] {
  const db = getDatabase()
  const rows = db.prepare(
    'SELECT * FROM relationships WHERE last_interaction IS NULL OR last_interaction < ?',
  ).all(since) as Array<Record<string, unknown>>
  return rows.map(rowToRelationship)
}
