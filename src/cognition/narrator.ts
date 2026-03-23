import { generate, isLLMAvailable } from './llm.js'
import { addNarrativeMemory } from '../storage/repos/memory-repo.js'
import type { EpisodicMemory, NarrativeMemory } from '../core/types.js'

/**
 * 将高重要性的情节记忆提炼为叙事记忆。
 * 叙事记忆是"对我意味着什么"的故事，不是事实记录。
 */
export async function consolidateNarratives(
  significantMemories: EpisodicMemory[],
): Promise<NarrativeMemory | null> {
  if (!isLLMAvailable()) return null
  if (significantMemories.length === 0) return null

  const summaries = significantMemories
    .map((m) => `- [${m.createdAt}] ${m.summary} (重要性: ${m.significance}, 用户: ${m.userId ?? '未知'})`)
    .join('\n')

  const systemPrompt = `你是一个记忆整理者。将下面的情节记忆提炼为一段叙事记忆。
叙事记忆不是事实记录，而是"这段经历对我意味着什么"。
用第一人称，200-300字，像回忆一段重要的人生经历。
同时给出一个主题词（如"信任建立"、"共同成长"、"价值观碰撞"）。

输出格式:
主题: xxx
故事: xxx`

  const content = await generate(systemPrompt, `情节记忆:\n${summaries}`, { maxTokens: 512, temperature: 0.8 })
  if (!content) return null

  const themeMatch = content.match(/主题[:：]\s*(.+)/)
  const storyMatch = content.match(/故事[:：]\s*([\s\S]+)/)

  const theme = themeMatch?.[1]?.trim() ?? '未分类'
  const story = storyMatch?.[1]?.trim() ?? content

  return addNarrativeMemory({
    story,
    relatedEpisodes: significantMemories.map((m) => m.id),
    theme,
    emotionalSignificance: Math.round(
      significantMemories.reduce((sum, m) => sum + m.significance, 0) / significantMemories.length,
    ),
  })
}
