import {
  addSemanticMemory,
  confirmSemanticMemory,
  searchSemanticMemories,
  getAllSemanticMemories,
} from '../../storage/repos/memory-repo.js'
import type { SemanticMemory, SemanticMemoryInput } from '../types.js'

export class SemanticMemoryManager {
  add(input: SemanticMemoryInput): SemanticMemory {
    return addSemanticMemory(input)
  }

  confirm(id: string, newConfidence?: number): void {
    confirmSemanticMemory(id, newConfidence)
  }

  search(query: string, limit = 10): SemanticMemory[] {
    return searchSemanticMemories(query, limit)
  }

  getAll(): SemanticMemory[] {
    return getAllSemanticMemories()
  }
}
