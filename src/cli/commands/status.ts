import { Anima } from '../../anima.js'
import { getZoneName } from '../../core/emotions.js'
import { getStage } from '../../core/relationships.js'
import { EMOTION_DIMENSIONS } from '../../core/types.js'
import { getLatestJournals } from '../../storage/repos/journal-repo.js'

export function runStatus(): void {
  const anima = new Anima()

  const identity = anima.identity.get()
  if (!identity) {
    console.error('尚未初始化。请先运行: anima init <名称>')
    anima.shutdown()
    process.exit(1)
  }

  console.log(`\n=== ${identity.name} ===\n`)

  if (identity.role) console.log(`角色: ${identity.role}`)
  if (identity.personalityTraits.length > 0) {
    console.log(`性格: ${identity.personalityTraits.join(', ')}`)
  }

  console.log('\n--- 情绪状态 ---\n')
  const emotions = anima.emotions.getCurrent()
  for (const dim of EMOTION_DIMENSIONS) {
    const value = emotions[dim]
    const zone = getZoneName(dim, value)
    const bar = '█'.repeat(Math.floor(value / 10)) + '░'.repeat(10 - Math.floor(value / 10))
    console.log(`  ${dim.padEnd(12)} ${bar} ${value}/100 (${zone})`)
  }

  const relationships = anima.relationships.getAll()
  if (relationships.length > 0) {
    console.log('\n--- 关系 ---\n')
    for (const rel of relationships) {
      const stage = getStage(rel.depth)
      console.log(`  ${rel.displayName}: ${rel.depth}/100 (${stage}) - ${rel.totalInteractions} 次互动`)
    }
  }

  const journals = getLatestJournals(undefined, 3)
  if (journals.length > 0) {
    console.log('\n--- 最近内心日记 ---\n')
    for (const j of journals) {
      console.log(`  [${j.type}] ${j.content.slice(0, 80)}...`)
    }
  }

  console.log('')
  anima.shutdown()
}
