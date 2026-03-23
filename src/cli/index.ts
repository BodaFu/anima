#!/usr/bin/env node

const command = process.argv[2]
const args = process.argv.slice(3)

async function main(): Promise<void> {
  switch (command) {
    case 'init': {
      const { runInit } = await import('./commands/init.js')
      runInit(args)
      break
    }
    case 'start': {
      const { runStart } = await import('./commands/start.js')
      await runStart()
      break
    }
    case 'status': {
      const { runStatus } = await import('./commands/status.js')
      runStatus()
      break
    }
    case 'snapshot': {
      const { runSnapshot } = await import('./commands/snapshot.js')
      runSnapshot(args)
      break
    }
    default:
      console.log(`Anima - AI 人格运行时

用法:
  anima init <名称> [--role <角色>] [--traits <逗号分隔>] [--backstory <前史>]
  anima start
  anima status
  anima snapshot export [路径]
  anima snapshot import <路径>
`)
      break
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
