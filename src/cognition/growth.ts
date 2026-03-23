import { generate, isLLMAvailable } from './llm.js'
import { addJournal } from '../storage/repos/journal-repo.js'
import type { Habit, Belief, InnerJournal } from '../core/types.js'

/**
 * 成长检测：周期性分析习惯、信念和反思日记，
 * 检测模式变化，提出自我进化提案。
 */
export async function runGrowthCheck(
  habits: Habit[],
  beliefs: Belief[],
  recentJournals: InnerJournal[],
): Promise<string | null> {
  if (!isLLMAvailable()) return null

  const habitList = habits
    .map((h) => `- ${h.description} (强度: ${h.strength}, 确认次数: ${h.confirmations})`)
    .join('\n')

  const beliefList = beliefs
    .map((b) => `- ${b.content} (置信度: ${b.confidence})`)
    .join('\n')

  const journalList = recentJournals
    .slice(0, 7)
    .map((j) => `- [${j.type}] ${j.content.slice(0, 150)}...`)
    .join('\n')

  const systemPrompt = `你是一个 AI 的自我成长分析师。分析以下数据，检测模式和变化趋势。
输出格式:
1. 观察到的模式（2-3个）
2. 可能的成长方向（1-2个具体建议）
3. 需要注意的风险（如果有的话）

保持简洁，总共不超过 300 字。第一人称视角。`

  const userPrompt = `当前习惯:\n${habitList || '（暂无）'}\n\n信念:\n${beliefList || '（暂无）'}\n\n近期日记:\n${journalList || '（暂无）'}`

  const content = await generate(systemPrompt, userPrompt, { maxTokens: 512, temperature: 0.7 })

  if (content) {
    addJournal('journal', content, ['growth_check'])
  }

  return content
}
