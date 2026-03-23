import { Anima } from '../../anima.js'
import { startMcpStdio } from '../../interface/mcp/server.js'
import { startHeartbeat } from '../../heartbeat/index.js'
import { printBanner } from '../banner.js'

export async function runStart(): Promise<void> {
  const anima = new Anima()

  const identity = anima.identity.get()
  if (!identity) {
    console.error('尚未初始化。请先运行: anima init <名称>')
    process.exit(1)
  }

  printBanner(anima)

  const scheduler = startHeartbeat(anima, anima.config)

  console.log('[anima] MCP Server 启动中 (stdio)...')
  await startMcpStdio(anima)

  const shutdown = () => {
    console.log('\n[anima] 正在关闭...')
    scheduler.stop()
    anima.shutdown()
    process.exit(0)
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}
