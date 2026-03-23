import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { registerTools } from './tools.js'
import { registerResources } from './resources.js'
import { registerPrompts } from './prompts.js'
import type { Anima } from '../../anima.js'

export function createMcpServer(anima: Anima): McpServer {
  const server = new McpServer({
    name: 'anima',
    version: '0.1.0',
  })

  registerTools(server, anima)
  registerResources(server, anima)
  registerPrompts(server, anima)

  return server
}

export async function startMcpStdio(anima: Anima): Promise<void> {
  const server = createMcpServer(anima)
  const transport = new StdioServerTransport()
  await server.connect(transport)
}
