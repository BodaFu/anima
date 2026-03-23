import {
  getRelationship,
  getAllRelationships,
  upsertRelationship,
  updateRelationshipDepth,
  updateRelationshipTrust,
  updateInteractionPatterns,
  recordInteraction,
  addMilestone,
  getMilestones,
  getRelationshipsWithoutInteractionSince,
} from '../storage/repos/relationship-repo.js'
import type {
  Relationship,
  RelationshipInput,
  RelationshipStage,
  RelationshipOutput,
  Milestone,
  MilestoneType,
  InteractionPatterns,
} from './types.js'
import { RELATIONSHIP_STAGES } from './types.js'

function clamp(value: number, min = 1, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)))
}

export function getStage(depth: number): RelationshipStage {
  if (depth <= 20) return RELATIONSHIP_STAGES[0]
  if (depth <= 40) return RELATIONSHIP_STAGES[1]
  if (depth <= 60) return RELATIONSHIP_STAGES[2]
  if (depth <= 80) return RELATIONSHIP_STAGES[3]
  return RELATIONSHIP_STAGES[4]
}

export class RelationshipEngine {
  get(userId: string): Relationship | null {
    return getRelationship(userId)
  }

  getAll(): Relationship[] {
    return getAllRelationships()
  }

  getOrCreate(userId: string, displayName: string): Relationship {
    const existing = getRelationship(userId)
    if (existing) return existing
    return upsertRelationship({ id: userId, displayName })
  }

  getOutput(userId: string): RelationshipOutput | null {
    const rel = getRelationship(userId)
    if (!rel) return null

    let daysSince: number | null = null
    if (rel.lastInteraction) {
      const diff = Date.now() - new Date(rel.lastInteraction).getTime()
      daysSince = Math.floor(diff / (24 * 60 * 60 * 1000))
    }

    return {
      depth: {
        value: rel.depth,
        range: [1, 100],
        stage: getStage(rel.depth),
      },
      trust: rel.trustDomains,
      daysSinceLastInteraction: daysSince,
      totalInteractions: rel.totalInteractions,
    }
  }

  /**
   * 在一次互动后，适度增加关系深度。
   * boost 取决于互动质量（默认 +2）。
   */
  onInteraction(userId: string, displayName: string, depthBoost = 2): Relationship {
    this.getOrCreate(userId, displayName)
    recordInteraction(userId)

    const rel = getRelationship(userId)!
    const newDepth = clamp(rel.depth + depthBoost)
    if (newDepth !== rel.depth) {
      updateRelationshipDepth(userId, newDepth)
    }

    return getRelationship(userId)!
  }

  adjustTrust(userId: string, domain: string, delta: number): void {
    const rel = getRelationship(userId)
    if (!rel) return

    const trust = { ...rel.trustDomains }
    trust[domain] = clamp((trust[domain] ?? 50) + delta)
    updateRelationshipTrust(userId, trust)
  }

  setPatterns(userId: string, patterns: InteractionPatterns): void {
    updateInteractionPatterns(userId, patterns)
  }

  addMilestone(userId: string, type: MilestoneType, description: string, emotionalWeight = 70): Milestone {
    return addMilestone({
      relationshipId: userId,
      type,
      description,
      emotionalWeight: clamp(emotionalWeight),
      timestamp: new Date().toISOString(),
    })
  }

  getMilestones(userId: string): Milestone[] {
    return getMilestones(userId)
  }

  /**
   * 关系深度自然衰减：长时间未互动的关系缓慢下降。
   * rate: 每次衰减量（默认 -1）
   */
  fadeAll(rate = 1): number {
    const threshold = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    const stale = getRelationshipsWithoutInteractionSince(threshold)
    let changed = 0

    for (const rel of stale) {
      if (rel.depth <= 1) continue
      const newDepth = clamp(rel.depth - rate)
      if (newDepth !== rel.depth) {
        updateRelationshipDepth(rel.id, newDepth)
        changed++
      }
    }

    return changed
  }
}
