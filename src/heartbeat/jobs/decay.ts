import type { Anima } from '../../anima.js'
import type { ScheduledJob } from '../scheduler.js'

export function createEmotionDecayJob(anima: Anima, intervalMs: number): ScheduledJob {
  return {
    name: 'emotion_decay',
    intervalMs,
    run: () => {
      const result = anima.emotions.decay(0.1)
      console.log(`[heartbeat] 情绪衰减完成`)
    },
  }
}

export function createRelationshipFadeJob(anima: Anima, intervalMs: number): ScheduledJob {
  return {
    name: 'relationship_fade',
    intervalMs,
    run: () => {
      const changed = anima.relationships.fadeAll(1)
      if (changed > 0) {
        console.log(`[heartbeat] ${changed} 个关系深度衰减`)
      }
    },
  }
}

export function createMemoryFadeJob(anima: Anima, intervalMs: number): ScheduledJob {
  return {
    name: 'memory_fade',
    intervalMs,
    run: () => {
      const decayed = anima.episodicMemory.fade(3, 5)
      const archived = anima.episodicMemory.archive(5)
      if (decayed > 0 || archived > 0) {
        console.log(`[heartbeat] 记忆衰减: ${decayed} 条降低, ${archived} 条归档`)
      }
    },
  }
}
