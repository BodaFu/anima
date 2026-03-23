import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { initDatabase, closeDatabase } from '../storage/database.js'
import { EpisodicMemoryManager } from './memory/episodic.js'
import { SemanticMemoryManager } from './memory/semantic.js'
import { NarrativeMemoryManager } from './memory/narrative.js'
import fs from 'node:fs'

const TEST_DIR = '.anima-test-memory'

beforeEach(() => {
  initDatabase(TEST_DIR)
})

afterEach(() => {
  closeDatabase()
  fs.rmSync(TEST_DIR, { recursive: true, force: true })
})

describe('EpisodicMemoryManager', () => {
  it('添加和检索情节记忆', () => {
    const mgr = new EpisodicMemoryManager()
    const mem = mgr.add({ userId: 'u1', summary: '讨论了换工作的事', significance: 75, tags: ['职业'] })
    expect(mem.summary).toBe('讨论了换工作的事')
    expect(mem.significance).toBe(75)

    const found = mgr.getByUser('u1')
    expect(found.length).toBe(1)
  })

  it('recall 加固 significance', () => {
    const mgr = new EpisodicMemoryManager()
    const mem = mgr.add({ summary: '重要对话', significance: 50 })
    const recalled = mgr.recall(mem.id)!
    expect(recalled.significance).toBe(55)
    expect(recalled.lastRecalled).not.toBeNull()
  })

  it('search 按关键词搜索', () => {
    const mgr = new EpisodicMemoryManager()
    mgr.add({ summary: '一起看了日落' })
    mgr.add({ summary: '讨论了代码架构' })
    mgr.add({ summary: '日出很美' })

    const results = mgr.search('日')
    expect(results.length).toBe(2)
  })
})

describe('SemanticMemoryManager', () => {
  it('添加和确认语义记忆', () => {
    const mgr = new SemanticMemoryManager()
    const mem = mgr.add({ fact: '付博达喜欢深夜写代码', confidence: 60 })
    expect(mem.confidence).toBe(60)

    mgr.confirm(mem.id)
    const all = mgr.getAll()
    expect(all[0].confidence).toBe(65)
  })
})

describe('NarrativeMemoryManager', () => {
  it('添加叙事记忆', () => {
    const mgr = new NarrativeMemoryManager()
    const mem = mgr.add('那是我们第一次真正深聊', ['ep1', 'ep2'], '信任建立', 80)
    expect(mem.theme).toBe('信任建立')
    expect(mem.relatedEpisodes).toEqual(['ep1', 'ep2'])
  })
})
