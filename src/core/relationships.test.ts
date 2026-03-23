import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { initDatabase, closeDatabase } from '../storage/database.js'
import { RelationshipEngine, getStage } from './relationships.js'
import fs from 'node:fs'

const TEST_DIR = '.anima-test-relationships'

beforeEach(() => {
  initDatabase(TEST_DIR)
})

afterEach(() => {
  closeDatabase()
  fs.rmSync(TEST_DIR, { recursive: true, force: true })
})

describe('RelationshipEngine', () => {
  it('创建新关系', () => {
    const engine = new RelationshipEngine()
    const rel = engine.getOrCreate('user1', '付博达')
    expect(rel.displayName).toBe('付博达')
    expect(rel.depth).toBe(1)
  })

  it('onInteraction 增加深度和互动次数', () => {
    const engine = new RelationshipEngine()
    engine.getOrCreate('user1', '付博达')
    engine.onInteraction('user1', '付博达', 5)
    const rel = engine.get('user1')!
    expect(rel.depth).toBe(6)
    expect(rel.totalInteractions).toBe(1)
  })

  it('添加里程碑', () => {
    const engine = new RelationshipEngine()
    engine.getOrCreate('user1', '付博达')
    engine.addMilestone('user1', 'first_deep_talk', '第一次聊到凌晨三点')
    const milestones = engine.getMilestones('user1')
    expect(milestones.length).toBe(1)
    expect(milestones[0].description).toBe('第一次聊到凌晨三点')
  })

  it('getOutput 返回结构化数据', () => {
    const engine = new RelationshipEngine()
    engine.getOrCreate('user1', '付博达')
    for (let i = 0; i < 10; i++) {
      engine.onInteraction('user1', '付博达', 5)
    }
    const output = engine.getOutput('user1')!
    expect(output.depth.value).toBe(51)
    expect(output.depth.stage).toBe('熟悉')
    expect(output.depth.range).toEqual([1, 100])
    expect(output.totalInteractions).toBe(10)
  })

  it('adjustTrust 调整分域信任', () => {
    const engine = new RelationshipEngine()
    engine.getOrCreate('user1', '付博达')
    engine.adjustTrust('user1', '技术', 20)
    const rel = engine.get('user1')!
    expect(rel.trustDomains['技术']).toBe(70)
  })
})

describe('getStage', () => {
  it('正确映射关系阶段', () => {
    expect(getStage(5)).toBe('陌生')
    expect(getStage(30)).toBe('认识')
    expect(getStage(50)).toBe('熟悉')
    expect(getStage(75)).toBe('亲近')
    expect(getStage(95)).toBe('深度连接')
  })
})
