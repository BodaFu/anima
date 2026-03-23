import { Scheduler } from './scheduler.js'
import { createEmotionDecayJob, createRelationshipFadeJob, createMemoryFadeJob } from './jobs/decay.js'
import type { Anima } from '../anima.js'
import type { AnimaConfig } from '../core/types.js'

export function startHeartbeat(anima: Anima, config: AnimaConfig): Scheduler {
  const scheduler = new Scheduler()
  const hb = config.heartbeat

  if (!hb?.enabled) {
    console.log('[heartbeat] 已禁用')
    return scheduler
  }

  const jobs = [
    createEmotionDecayJob(anima, hb.emotionDecayIntervalMs),
    createRelationshipFadeJob(anima, hb.relationshipFadeIntervalMs),
    createMemoryFadeJob(anima, hb.memoryFadeIntervalMs),
  ]

  scheduler.start(jobs)
  return scheduler
}
