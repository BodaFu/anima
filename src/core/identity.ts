import { getIdentity, upsertIdentity } from '../storage/repos/identity-repo.js'
import { updateEmotionState } from '../storage/repos/emotion-repo.js'
import type { Identity, IdentityInput, EmotionVector } from './types.js'
import { DEFAULT_EMOTION_BASELINE } from './types.js'

export class IdentityManager {
  get(): Identity | null {
    return getIdentity()
  }

  getOrThrow(): Identity {
    const identity = getIdentity()
    if (!identity) throw new Error('Identity not initialized. Run `anima init` first.')
    return identity
  }

  init(input: IdentityInput): Identity {
    const identity = upsertIdentity(input)

    const baseline: EmotionVector = { ...DEFAULT_EMOTION_BASELINE, ...input.emotionalBaseline }
    updateEmotionState(baseline)

    return identity
  }

  update(input: Partial<IdentityInput>): Identity {
    const current = this.getOrThrow()
    return upsertIdentity({
      name: input.name ?? current.name,
      role: input.role ?? current.role ?? undefined,
      personalityTraits: input.personalityTraits ?? current.personalityTraits,
      values: input.values ?? current.values,
      speakingStyle: input.speakingStyle ?? current.speakingStyle ?? undefined,
      emotionalBaseline: input.emotionalBaseline ?? current.emotionalBaseline,
      backstory: input.backstory ?? current.backstory ?? undefined,
    })
  }
}
