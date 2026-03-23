import { z } from 'zod'
import type { Anima } from '../../anima.js'

export function registerTools(server: { tool: Function }, anima: Anima): void {
  server.tool(
    'anima_awaken',
    '对话开始时调用，获取当前内在状态（情绪 + 关系 + 记忆 + 行为倾向描述）',
    {
      userId: z.string().optional().describe('当前对话用户的 ID'),
      displayName: z.string().optional().describe('用户的显示名称'),
    },
    async (args: { userId?: string; displayName?: string }) => {
      const result = await anima.awaken(args.userId, args.displayName)
      return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] }
    },
  )

  server.tool(
    'anima_feel',
    '对话结束后提交交互摘要，Anima 更新内部状态（情绪/记忆/关系）',
    {
      userId: z.string().describe('对话用户 ID'),
      summary: z.string().describe('这段交互的简要摘要'),
      emotionalImpact: z.object({
        joy: z.number().optional(),
        energy: z.number().optional(),
        connection: z.number().optional(),
        curiosity: z.number().optional(),
        confidence: z.number().optional(),
        tension: z.number().optional(),
      }).optional().describe('情绪影响（各维度的增减值，如 +10 / -5）'),
      significantMoment: z.string().optional().describe('如果有重要时刻，描述它'),
      tags: z.array(z.string()).optional().describe('标签'),
    },
    async (args: {
      userId: string
      summary: string
      emotionalImpact?: Record<string, number>
      significantMoment?: string
      tags?: string[]
    }) => {
      await anima.feel(args)
      return { content: [{ type: 'text' as const, text: '已更新内部状态。' }] }
    },
  )

  server.tool(
    'anima_recall',
    '按关键词检索记忆（情节记忆 + 叙事记忆 + 语义记忆）',
    {
      query: z.string().describe('搜索关键词'),
      userId: z.string().optional().describe('限定某个用户相关的记忆'),
      limit: z.number().optional().describe('返回数量上限'),
    },
    async (args: { query: string; userId?: string; limit?: number }) => {
      const limit = args.limit ?? 10
      const episodic = args.userId
        ? anima.episodicMemory.getByUser(args.userId, limit)
        : anima.episodicMemory.search(args.query, limit)
      const narrative = anima.narrativeMemory.search(args.query, 3)
      const semantic = anima.semanticMemory.search(args.query, 5)

      for (const mem of episodic) {
        anima.episodicMemory.recall(mem.id)
      }

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({ episodic, narrative, semantic }, null, 2),
        }],
      }
    },
  )

  server.tool(
    'anima_milestone',
    '标记一个关系里程碑事件',
    {
      userId: z.string().describe('用户 ID'),
      type: z.enum([
        'first_deep_talk',
        'shared_vulnerability',
        'conflict_resolved',
        'collaborated_on_hard_problem',
        'long_absence_reunion',
        'custom',
      ]).describe('里程碑类型'),
      description: z.string().describe('叙事描述'),
      emotionalWeight: z.number().optional().describe('情感重量 1-100'),
    },
    async (args: { userId: string; type: string; description: string; emotionalWeight?: number }) => {
      const milestone = anima.relationships.addMilestone(
        args.userId,
        args.type as any,
        args.description,
        args.emotionalWeight,
      )
      return { content: [{ type: 'text' as const, text: JSON.stringify(milestone, null, 2) }] }
    },
  )

  server.tool(
    'anima_nudge',
    '外部事件通知（用户上线、特殊日期等），影响情绪状态',
    {
      event: z.string().describe('事件描述'),
      emotionalImpact: z.object({
        joy: z.number().optional(),
        energy: z.number().optional(),
        connection: z.number().optional(),
        curiosity: z.number().optional(),
        confidence: z.number().optional(),
        tension: z.number().optional(),
      }).optional().describe('情绪影响'),
    },
    async (args: { event: string; emotionalImpact?: Record<string, number> }) => {
      if (args.emotionalImpact) {
        anima.emotions.applyImpact(args.emotionalImpact, args.event)
      }
      return { content: [{ type: 'text' as const, text: `已处理事件: ${args.event}` }] }
    },
  )

  server.tool(
    'anima_status',
    '查看当前完整状态（身份 + 情绪 + 关系 + 自我认知）',
    {},
    async () => {
      const identity = anima.identity.get()
      const emotions = anima.emotions.getOutput()
      const relationships = anima.relationships.getAll().map((r) => ({
        id: r.id,
        displayName: r.displayName,
        depth: r.depth,
        stage: anima.relationships.getOutput(r.id)?.depth.stage,
        lastInteraction: r.lastInteraction,
      }))
      const habits = anima.selfModel.getHabits()
      const beliefs = anima.selfModel.getBeliefs()
      const alive = anima.clock.aliveForHuman()

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({ identity, emotions, relationships, habits, beliefs, alive }, null, 2),
        }],
      }
    },
  )
}
