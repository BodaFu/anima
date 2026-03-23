import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { initDatabase, closeDatabase } from '../storage/database.js'
import { EmotionEngine, getZoneName } from './emotions.js'
import { IdentityManager } from './identity.js'
import fs from 'node:fs'
import path from 'node:path'

const TEST_DIR = '.anima-test-emotions'

beforeEach(() => {
  initDatabase(TEST_DIR)
  new IdentityManager().init({ name: 'test' })
})

afterEach(() => {
  closeDatabase()
  fs.rmSync(TEST_DIR, { recursive: true, force: true })
})

describe('EmotionEngine', () => {
  it('初始状态为基线值', () => {
    const engine = new EmotionEngine()
    const state = engine.getCurrent()
    expect(state.joy).toBe(50)
    expect(state.tension).toBe(30)
  })

  it('applyImpact 正确更新情绪', () => {
    const engine = new EmotionEngine()
    engine.applyImpact({ joy: 20, tension: -10 }, '开心的对话')
    const state = engine.getCurrent()
    expect(state.joy).toBe(70)
    expect(state.tension).toBe(20)
  })

  it('数值限制在 1-100 之间', () => {
    const engine = new EmotionEngine()
    engine.applyImpact({ joy: 200 }, '极端测试')
    expect(engine.getCurrent().joy).toBe(100)

    engine.applyImpact({ joy: -300 }, '极端测试')
    expect(engine.getCurrent().joy).toBe(1)
  })

  it('decay 向基线衰减', () => {
    const engine = new EmotionEngine()
    engine.applyImpact({ joy: 40 }, '大喜')
    expect(engine.getCurrent().joy).toBe(90)

    engine.decay(0.5)
    const after = engine.getCurrent()
    expect(after.joy).toBeLessThan(90)
    expect(after.joy).toBeGreaterThan(50)
  })

  it('getOutput 返回完整输出', () => {
    const engine = new EmotionEngine()
    const output = engine.getOutput()
    expect(output.joy.value).toBe(50)
    expect(output.joy.range).toEqual([1, 100])
    expect(output.joy.zone).toBe('平稳')
    expect(output.joy.trend).toBe('stable')
  })

  it('记录情绪变化历史', () => {
    const engine = new EmotionEngine()
    engine.applyImpact({ joy: 10 }, '原因A')
    engine.applyImpact({ joy: -5 }, '原因B')
    const shifts = engine.getRecentShifts(10)
    expect(shifts.length).toBe(2)
    expect(shifts[0].cause).toBe('原因B')
  })
})

describe('getZoneName', () => {
  it('正确映射区间', () => {
    expect(getZoneName('joy', 10)).toBe('极低')
    expect(getZoneName('joy', 30)).toBe('低落')
    expect(getZoneName('joy', 50)).toBe('平稳')
    expect(getZoneName('joy', 70)).toBe('愉悦')
    expect(getZoneName('joy', 90)).toBe('高涨')
    expect(getZoneName('tension', 15)).toBe('放松')
    expect(getZoneName('tension', 85)).toBe('焦灼')
  })
})
