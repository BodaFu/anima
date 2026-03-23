import type { Anima } from '../anima.js'
import { getZoneName } from '../core/emotions.js'
import { getStage } from '../core/relationships.js'

export function printBanner(anima: Anima): void {
  const identity = anima.identity.get()
  const emotions = anima.emotions.getCurrent()
  const relationships = anima.relationships.getAll()
  const joyZone = getZoneName('joy', emotions.joy)

  const name = identity?.name ?? '(未初始化)'
  const relCount = relationships.length
  const alive = anima.clock.aliveForHuman()

  console.log('')
  console.log('  ╭─────────────────────────────────╮')
  console.log('  │                                 │')
  console.log(`  │   Anima v0.1.0                  │`)
  console.log('  │                                 │')
  console.log(`  │   Identity: ${pad(name, 19)}│`)
  console.log(`  │   Mood: ${pad(`${joyZone} (${emotions.joy})`, 23)}│`)
  console.log(`  │   Alive for: ${pad(alive, 18)}│`)
  console.log(`  │   Relationships: ${pad(String(relCount), 14)}│`)
  console.log('  │                                 │')
  console.log('  ╰─────────────────────────────────╯')
  console.log('')
}

function pad(str: string, len: number): string {
  const visLen = [...str].length
  if (visLen >= len) return str
  return str + ' '.repeat(len - visLen)
}
