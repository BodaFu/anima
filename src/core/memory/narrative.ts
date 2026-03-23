import {
  addNarrativeMemory,
  getAllNarrativeMemories,
  searchNarrativeMemories,
} from '../../storage/repos/memory-repo.js'
import type { NarrativeMemory } from '../types.js'

export class NarrativeMemoryManager {
  add(story: string, relatedEpisodes: string[], theme: string, emotionalSignificance = 70): NarrativeMemory {
    return addNarrativeMemory({ story, relatedEpisodes, theme, emotionalSignificance })
  }

  getAll(): NarrativeMemory[] {
    return getAllNarrativeMemories()
  }

  search(query: string, limit = 5): NarrativeMemory[] {
    return searchNarrativeMemories(query, limit)
  }
}
