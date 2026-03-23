import { getBehavioralTemplate, getRelationshipTemplate, getTimeSinceTemplate } from './templates.js'
import { getZoneIndex } from '../core/emotions.js'
import { getStage } from '../core/relationships.js'
import { isLLMAvailable, generate } from '../cognition/llm.js'
import type { EmotionDimension, EmotionDimensionOutput, RelationshipOutput } from '../core/types.js'
import { EMOTION_DIMENSIONS } from '../core/types.js'

/**
 * 从情绪数值 + 上下文组合出行为倾向的自然语言描述。
 */
export async function composeBehavioralContext(
  emotions: Record<EmotionDimension, EmotionDimensionOutput>,
): Promise<string> {
  const significantDims = EMOTION_DIMENSIONS
    .filter((dim) => {
      const val = emotions[dim].value
      return val <= 30 || val >= 70 || emotions[dim].trend !== 'stable'
    })

  if (significantDims.length === 0) {
    return '状态平稳，没有特别突出的情绪波动，正常交流即可。'
  }

  const parts = significantDims.map((dim) => {
    const { value, trend } = emotions[dim]
    const zoneIdx = getZoneIndex(value) as 0 | 1 | 2 | 3 | 4
    return getBehavioralTemplate(dim, zoneIdx, trend)
  })

  const rawText = parts.join('。') + '。'

  if (isLLMAvailable()) {
    return polishWithLLM(rawText, 'behavioral')
  }

  return rawText
}

/**
 * 从关系数据 + 上下文组合出关系描述。
 */
export async function composeRelationshipContext(
  relationship: RelationshipOutput,
  memories: string[],
): Promise<string> {
  const stage = relationship.depth.stage
  const stageDesc = getRelationshipTemplate(stage)
  const timeDesc = getTimeSinceTemplate(relationship.daysSinceLastInteraction)

  const trustParts = Object.entries(relationship.trust)
    .filter(([, v]) => v >= 60 || v <= 30)
    .map(([domain, v]) => v >= 60 ? `在${domain}方面比较信任` : `在${domain}方面还不太放心`)

  const memoryParts = memories.length > 0
    ? `记得的事：${memories.slice(0, 3).join('；')}`
    : ''

  const parts = [
    stageDesc,
    timeDesc,
    ...trustParts,
    memoryParts,
  ].filter(Boolean)

  const rawText = parts.join('。') + '。'

  if (isLLMAvailable()) {
    return polishWithLLM(rawText, 'relationship')
  }

  return rawText
}

async function polishWithLLM(rawText: string, type: 'behavioral' | 'relationship'): Promise<string> {
  const systemPrompt = type === 'behavioral'
    ? '你是一个语言润色助手。把下面的行为倾向描述改写得更自然、更像内心独白，保持第二人称（"你"），不要添加新信息，保持简洁（2-3句话）。'
    : '你是一个语言润色助手。把下面的关系描述改写得更自然连贯，保持第二人称（"你"），不要添加新信息，保持简洁（2-3句话）。'

  try {
    const polished = await generate(systemPrompt, rawText, { maxTokens: 256, temperature: 0.6 })
    return polished || rawText
  } catch {
    return rawText
  }
}
