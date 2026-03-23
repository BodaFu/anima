import { getDatabase } from '../database.js'
import type { Identity, IdentityInput, EmotionVector } from '../../core/types.js'
import { DEFAULT_EMOTION_BASELINE } from '../../core/types.js'

function rowToIdentity(row: Record<string, unknown>): Identity {
  return {
    id: row.id as number,
    name: row.name as string,
    role: row.role as string | null,
    personalityTraits: JSON.parse((row.personality_traits as string) || '[]'),
    values: JSON.parse((row.values_list as string) || '[]'),
    speakingStyle: row.speaking_style as string | null,
    emotionalBaseline: {
      ...DEFAULT_EMOTION_BASELINE,
      ...JSON.parse((row.emotional_baseline as string) || '{}'),
    },
    backstory: row.backstory as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  }
}

export function getIdentity(): Identity | null {
  const db = getDatabase()
  const row = db.prepare('SELECT * FROM identity WHERE id = 1').get() as Record<string, unknown> | undefined
  return row ? rowToIdentity(row) : null
}

export function upsertIdentity(input: IdentityInput): Identity {
  const db = getDatabase()
  const baseline: EmotionVector = { ...DEFAULT_EMOTION_BASELINE, ...input.emotionalBaseline }
  const now = new Date().toISOString()

  db.prepare(`
    INSERT INTO identity (id, name, role, personality_traits, values_list, speaking_style, emotional_baseline, backstory, created_at, updated_at)
    VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      role = excluded.role,
      personality_traits = excluded.personality_traits,
      values_list = excluded.values_list,
      speaking_style = excluded.speaking_style,
      emotional_baseline = excluded.emotional_baseline,
      backstory = excluded.backstory,
      updated_at = excluded.updated_at
  `).run(
    input.name,
    input.role ?? null,
    JSON.stringify(input.personalityTraits ?? []),
    JSON.stringify(input.values ?? []),
    input.speakingStyle ?? null,
    JSON.stringify(baseline),
    input.backstory ?? null,
    now,
    now,
  )

  return getIdentity()!
}
