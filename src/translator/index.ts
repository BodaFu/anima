import { composeBehavioralContext, composeRelationshipContext } from './composer.js'
import type { EmotionDimension, EmotionDimensionOutput, RelationshipOutput } from '../core/types.js'

export interface TranslatedContext {
  behavioralContext: string
  relationshipContext: string | null
}

export async function translate(
  emotions: Record<EmotionDimension, EmotionDimensionOutput>,
  relationship: RelationshipOutput | null,
  relevantMemories: string[],
): Promise<TranslatedContext> {
  const behavioralContext = await composeBehavioralContext(emotions)

  let relationshipContext: string | null = null
  if (relationship) {
    relationshipContext = await composeRelationshipContext(relationship, relevantMemories)
  }

  return { behavioralContext, relationshipContext }
}
