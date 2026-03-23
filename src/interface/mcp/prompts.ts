import type { Anima } from '../../anima.js'

export function registerPrompts(server: { prompt: Function }, anima: Anima): void {
  server.prompt(
    'anima-context',
    '综合上下文 prompt 片段，agent 可直接拼入 system prompt',
    { userId: { description: '当前对话用户 ID（可选）', required: false } },
    async (args: { userId?: string }) => {
      const output = await anima.awaken(args.userId)

      const lines = [
        '## 当前内在状态',
        '',
        output.behavioralContext,
        '',
      ]

      if (output.relationshipContext) {
        lines.push('## 与当前用户的关系', '', output.relationshipContext, '')
      }

      if (output.relevantMemories.length > 0) {
        lines.push('## 相关记忆', '')
        for (const mem of output.relevantMemories) {
          lines.push(`- ${mem}`)
        }
        lines.push('')
      }

      return {
        messages: [{
          role: 'user' as const,
          content: { type: 'text' as const, text: lines.join('\n') },
        }],
      }
    },
  )
}
