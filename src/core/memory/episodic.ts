import {
  addEpisodicMemory,
  getEpisodicMemory,
  recallEpisodicMemory,
  getEpisodicMemoriesByUser,
  searchEpisodicMemories,
  getEpisodicMemoriesAboveSignificance,
  decayEpisodicSignificance,
  archiveStaleMemories,
} from '../../storage/repos/memory-repo.js'
import type { EpisodicMemory, EpisodicMemoryInput } from '../types.js'

export class EpisodicMemoryManager {
  add(input: EpisodicMemoryInput): EpisodicMemory {
    return addEpisodicMemory(input)
  }

  get(id: string): EpisodicMemory | null {
    return getEpisodicMemory(id)
  }

  /**
   * 回忆一段记忆：更新 lastRecalled，加固 significance (+5)
   */
  recall(id: string): EpisodicMemory | null {
    return recallEpisodicMemory(id)
  }

  getByUser(userId: string, limit = 20): EpisodicMemory[] {
    return getEpisodicMemoriesByUser(userId, limit)
  }

  search(query: string, limit = 10): EpisodicMemory[] {
    return searchEpisodicMemories(query, limit)
  }

  getSignificant(threshold = 60): EpisodicMemory[] {
    return getEpisodicMemoriesAboveSignificance(threshold)
  }

  /**
   * 记忆遗忘：未被回忆的情节记忆 significance 衰减。
   * 超过 7 天未被回忆的记忆每次衰减 decayAmount。
   */
  fade(decayAmount = 3, minThreshold = 5): number {
    return decayEpisodicSignificance(decayAmount, minThreshold)
  }

  /**
   * 归档（删除）significance 极低的记忆。
   */
  archive(threshold = 5): number {
    return archiveStaleMemories(threshold)
  }
}
