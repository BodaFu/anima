import {
  upsertHabit,
  getAllHabits,
  addBelief,
  getAllBeliefs,
} from '../storage/repos/journal-repo.js'
import type { Habit, Belief } from './types.js'

export class SelfModel {
  observeHabit(id: string, description: string): Habit {
    return upsertHabit(id, description)
  }

  getHabits(): Habit[] {
    return getAllHabits()
  }

  addBelief(content: string, confidence: number, formedFrom?: string): Belief {
    return addBelief(content, confidence, formedFrom)
  }

  getBeliefs(): Belief[] {
    return getAllBeliefs()
  }
}
