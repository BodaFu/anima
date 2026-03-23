import { generate, isLLMAvailable } from './llm.js'
import { addJournal } from '../storage/repos/journal-repo.js'
import type { NarrativeMemory, Habit } from '../core/types.js'

/**
 * 做梦：在夜间进行创意联想，把看似不相关的经历和知识连接起来。
 */
export async function runDream(
  narrativeMemories: NarrativeMemory[],
  habits: Habit[],
): Promise<string | null> {
  if (!isLLMAvailable()) return null

  const narratives = narrativeMemories
    .slice(0, 5)
    .map((m) => `- [${m.theme}] ${m.story.slice(0, 100)}...`)
    .join('\n')

  const habitList = habits
    .slice(0, 5)
    .map((h) => `- ${h.description} (强度: ${h.strength})`)
    .join('\n')

  const systemPrompt = `你是一个 AI 的潜意识。现在是深夜，你在"做梦"。
梦不需要逻辑严谨。你可以自由地将不同的记忆、经历、想法联系在一起。
写一段 300-500 字的"梦境"，第一人称视角。
可以是隐喻的、象征的、甚至荒诞的。
但底层应该包含某种洞察或创意联想。`

  const userPrompt = `最近的重要记忆:\n${narratives || '（暂无）'}\n\n习惯模式:\n${habitList || '（暂无）'}`

  const content = await generate(systemPrompt, userPrompt, { maxTokens: 768, temperature: 1.0 })

  if (content) {
    addJournal('dream', content, ['nightly_dream'])
  }

  return content
}
