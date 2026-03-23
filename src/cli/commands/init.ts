import { Anima } from '../../anima.js'
import type { IdentityInput } from '../../core/types.js'

export function runInit(args: string[]): void {
  const name = args[0]
  if (!name) {
    console.error('用法: anima init <名称> [--role <角色>] [--backstory <前史>]')
    process.exit(1)
  }

  const input: IdentityInput = { name }

  const roleIdx = args.indexOf('--role')
  if (roleIdx !== -1 && args[roleIdx + 1]) {
    input.role = args[roleIdx + 1]
  }

  const backstoryIdx = args.indexOf('--backstory')
  if (backstoryIdx !== -1 && args[backstoryIdx + 1]) {
    input.backstory = args[backstoryIdx + 1]
  }

  const traitsIdx = args.indexOf('--traits')
  if (traitsIdx !== -1 && args[traitsIdx + 1]) {
    input.personalityTraits = args[traitsIdx + 1].split(',').map((s) => s.trim())
  }

  const anima = new Anima()
  const identity = anima.identity.init(input)
  console.log(`Anima 已初始化: ${identity.name}`)
  if (identity.role) console.log(`  角色: ${identity.role}`)
  if (identity.backstory) console.log(`  前史: ${identity.backstory}`)
  anima.shutdown()
}
