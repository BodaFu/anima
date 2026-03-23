import { initDatabase, closeDatabase } from './storage/database.js'
import { initLLM } from './cognition/llm.js'
import { IdentityManager } from './core/identity.js'
import { EmotionEngine } from './core/emotions.js'
import { RelationshipEngine } from './core/relationships.js'
import { EpisodicMemoryManager } from './core/memory/episodic.js'
import { NarrativeMemoryManager } from './core/memory/narrative.js'
import { SemanticMemoryManager } from './core/memory/semantic.js'
import { SelfModel } from './core/self-model.js'
import { AnimaClock } from './core/clock.js'
import { translate } from './translator/index.js'
import type { AnimaConfig, AwakenOutput, FeelInput, EmotionDimension } from './core/types.js'
import { DEFAULT_CONFIG } from './core/types.js'

export class Anima {
  readonly identity: IdentityManager
  readonly emotions: EmotionEngine
  readonly relationships: RelationshipEngine
  readonly episodicMemory: EpisodicMemoryManager
  readonly narrativeMemory: NarrativeMemoryManager
  readonly semanticMemory: SemanticMemoryManager
  readonly selfModel: SelfModel
  readonly clock: AnimaClock
  readonly config: AnimaConfig

  constructor(config?: Partial<AnimaConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config }

    initDatabase(this.config.dataDir)

    if (this.config.llm) {
      initLLM(this.config.llm)
    }

    this.identity = new IdentityManager()
    this.emotions = new EmotionEngine()
    this.relationships = new RelationshipEngine()
    this.episodicMemory = new EpisodicMemoryManager()
    this.narrativeMemory = new NarrativeMemoryManager()
    this.semanticMemory = new SemanticMemoryManager()
    this.selfModel = new SelfModel()
    this.clock = new AnimaClock()
  }

  /**
   * 对话开始时调用：返回完整的内在状态上下文。
   */
  async awaken(userId?: string, displayName?: string): Promise<AwakenOutput> {
    const emotionOutput = this.emotions.getOutput()

    let relationshipOutput = null
    let relevantMemories: string[] = []

    if (userId) {
      if (displayName) {
        this.relationships.getOrCreate(userId, displayName)
      }
      relationshipOutput = this.relationships.getOutput(userId)

      const episodic = this.episodicMemory.getByUser(userId, 5)
      relevantMemories = episodic.map((m) => m.summary)
    }

    const translated = await translate(emotionOutput, relationshipOutput, relevantMemories)

    return {
      behavioralContext: translated.behavioralContext,
      relationshipContext: translated.relationshipContext ?? '没有关于当前用户的关系记录。',
      relevantMemories,
      emotions: emotionOutput,
      relationship: relationshipOutput,
    }
  }

  /**
   * 对话结束时调用：Anima "感受" 这段交互，更新内部状态。
   */
  async feel(input: FeelInput): Promise<void> {
    if (input.emotionalImpact) {
      this.emotions.applyImpact(input.emotionalImpact, `与 ${input.userId} 的对话: ${input.summary.slice(0, 50)}`)
    }

    this.relationships.onInteraction(input.userId, input.userId)

    this.episodicMemory.add({
      userId: input.userId,
      summary: input.summary,
      emotionalColor: input.emotionalImpact,
      significance: input.significantMoment ? 80 : 50,
      tags: input.tags,
    })

    if (input.significantMoment) {
      this.relationships.addMilestone(input.userId, 'custom', input.significantMoment)
    }
  }

  shutdown(): void {
    closeDatabase()
  }
}
