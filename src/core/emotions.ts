import {
  getEmotionState,
  updateEmotionState,
  recordEmotionShift,
  getRecentShifts,
  getShiftsSince,
} from '../storage/repos/emotion-repo.js'
import { getIdentity } from '../storage/repos/identity-repo.js'
import type {
  EmotionVector,
  EmotionDimension,
  EmotionState,
  EmotionShift,
  EmotionTrend,
  EmotionDimensionOutput,
} from './types.js'
import { EMOTION_DIMENSIONS, EMOTION_ZONES, DEFAULT_EMOTION_BASELINE } from './types.js'

function clamp(value: number, min = 1, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)))
}

export function getZoneIndex(value: number): number {
  if (value <= 20) return 0
  if (value <= 40) return 1
  if (value <= 60) return 2
  if (value <= 80) return 3
  return 4
}

export function getZoneName(dimension: EmotionDimension, value: number): string {
  return EMOTION_ZONES[dimension][getZoneIndex(value)]
}

export class EmotionEngine {
  getState(): EmotionState {
    return getEmotionState()
  }

  getCurrent(): EmotionVector {
    return this.getState().current
  }

  getOutput(): Record<EmotionDimension, EmotionDimensionOutput> {
    const state = this.getState()
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    const recentShifts = getShiftsSince(oneHourAgo)

    const result = {} as Record<EmotionDimension, EmotionDimensionOutput>

    for (const dim of EMOTION_DIMENSIONS) {
      const value = state.current[dim]
      const trend = this.computeTrend(dim, recentShifts)
      result[dim] = {
        value,
        range: [1, 100],
        zone: getZoneName(dim, value),
        trend,
      }
    }

    return result
  }

  applyImpact(impact: Partial<EmotionVector>, cause: string): EmotionVector {
    const current = this.getCurrent()
    const now = new Date().toISOString()
    const updated = { ...current }

    for (const dim of EMOTION_DIMENSIONS) {
      const delta = impact[dim]
      if (delta === undefined || delta === 0) continue

      const oldValue = current[dim]
      const newValue = clamp(oldValue + delta)
      updated[dim] = newValue

      recordEmotionShift({
        dimension: dim,
        oldValue,
        newValue,
        delta: newValue - oldValue,
        cause,
        timestamp: now,
      })
    }

    updateEmotionState(updated)
    return updated
  }

  /**
   * 情绪向基线衰减。
   * 每次调用时，每个维度按 rate 比例向基线靠近。
   * rate=0.1 表示缩小与基线差距的 10%。
   */
  decay(rate = 0.1): EmotionVector {
    const current = this.getCurrent()
    const identity = getIdentity()
    const baseline = identity?.emotionalBaseline ?? DEFAULT_EMOTION_BASELINE
    const now = new Date().toISOString()
    const updated = { ...current }

    for (const dim of EMOTION_DIMENSIONS) {
      const diff = baseline[dim] - current[dim]
      if (Math.abs(diff) < 1) continue

      const delta = Math.round(diff * rate)
      if (delta === 0) continue

      const oldValue = current[dim]
      const newValue = clamp(oldValue + delta)
      updated[dim] = newValue

      recordEmotionShift({
        dimension: dim,
        oldValue,
        newValue,
        delta: newValue - oldValue,
        cause: '自然衰减',
        timestamp: now,
      })
    }

    updateEmotionState(updated)
    return updated
  }

  getRecentShifts(limit = 20): EmotionShift[] {
    return getRecentShifts(limit)
  }

  private computeTrend(dimension: EmotionDimension, recentShifts: EmotionShift[]): EmotionTrend {
    const relevant = recentShifts.filter((s) => s.dimension === dimension)
    if (relevant.length === 0) return 'stable'

    const totalDelta = relevant.reduce((sum, s) => sum + s.delta, 0)
    if (totalDelta > 2) return 'rising'
    if (totalDelta < -2) return 'declining'
    return 'stable'
  }
}
