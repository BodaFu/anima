import { EpisodicMemoryManager } from './episodic.js'

/**
 * 遗忘调度：对情节记忆执行衰减和归档。
 * 由心跳引擎定期调用。
 */
export function runForgettingCycle(): { decayed: number; archived: number } {
  const episodic = new EpisodicMemoryManager()
  const decayed = episodic.fade(3, 5)
  const archived = episodic.archive(5)
  return { decayed, archived }
}
