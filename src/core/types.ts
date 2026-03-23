// ============================================================
// Anima 核心类型定义
// ============================================================

// ---- 通用 ----

export type Timestamp = string // ISO 8601

// ---- 情绪系统 ----

export const EMOTION_DIMENSIONS = [
  'joy',
  'energy',
  'connection',
  'curiosity',
  'confidence',
  'tension',
] as const

export type EmotionDimension = (typeof EMOTION_DIMENSIONS)[number]

export interface EmotionVector {
  joy: number
  energy: number
  connection: number
  curiosity: number
  confidence: number
  tension: number
}

export type EmotionTrend = 'rising' | 'declining' | 'stable'

export const EMOTION_ZONES = {
  joy: ['极低', '低落', '平稳', '愉悦', '高涨'],
  energy: ['极低', '低落', '平稳', '充沛', '高涨'],
  connection: ['疏离', '淡漠', '温和', '亲切', '强烈'],
  curiosity: ['极低', '低落', '平稳', '活跃', '高涨'],
  confidence: ['极低', '低落', '平稳', '充足', '高涨'],
  tension: ['放松', '平静', '微张', '紧绷', '焦灼'],
} as const satisfies Record<EmotionDimension, readonly [string, string, string, string, string]>

export interface EmotionDimensionOutput {
  value: number
  range: [number, number]
  zone: string
  trend: EmotionTrend
}

export interface EmotionShift {
  id?: number
  dimension: EmotionDimension
  oldValue: number
  newValue: number
  delta: number
  cause: string
  timestamp: Timestamp
}

export interface EmotionState {
  current: EmotionVector
  updatedAt: Timestamp
}

// ---- 身份 ----

export interface Identity {
  id: number
  name: string
  role: string | null
  personalityTraits: string[]
  values: string[]
  speakingStyle: string | null
  emotionalBaseline: EmotionVector
  backstory: string | null
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface IdentityInput {
  name: string
  role?: string
  personalityTraits?: string[]
  values?: string[]
  speakingStyle?: string
  emotionalBaseline?: Partial<EmotionVector>
  backstory?: string
}

// ---- 关系系统 ----

export const RELATIONSHIP_STAGES = ['陌生', '认识', '熟悉', '亲近', '深度连接'] as const
export type RelationshipStage = (typeof RELATIONSHIP_STAGES)[number]

export interface Relationship {
  id: string
  displayName: string
  depth: number
  trustDomains: Record<string, number>
  interactionPatterns: InteractionPatterns
  lastInteraction: Timestamp | null
  totalInteractions: number
  firstMet: Timestamp
  updatedAt: Timestamp
}

export interface InteractionPatterns {
  averageSessionLength?: number
  preferredTopics?: string[]
  communicationStyle?: string
  activeHours?: number[]
}

export interface RelationshipInput {
  id: string
  displayName: string
  depth?: number
  trustDomains?: Record<string, number>
}

export interface Milestone {
  id?: number
  relationshipId: string
  type: MilestoneType
  description: string
  emotionalWeight: number
  timestamp: Timestamp
}

export type MilestoneType =
  | 'first_deep_talk'
  | 'shared_vulnerability'
  | 'conflict_resolved'
  | 'collaborated_on_hard_problem'
  | 'long_absence_reunion'
  | 'custom'

export interface RelationshipOutput {
  depth: { value: number; range: [number, number]; stage: RelationshipStage }
  trust: Record<string, number>
  daysSinceLastInteraction: number | null
  totalInteractions: number
}

// ---- 记忆系统 ----

export interface EpisodicMemory {
  id: string
  userId: string | null
  summary: string
  emotionalColor: Partial<EmotionVector>
  significance: number
  tags: string[]
  createdAt: Timestamp
  lastRecalled: Timestamp | null
}

export interface EpisodicMemoryInput {
  userId?: string
  summary: string
  emotionalColor?: Partial<EmotionVector>
  significance?: number
  tags?: string[]
}

export interface NarrativeMemory {
  id: string
  story: string
  relatedEpisodes: string[]
  theme: string
  emotionalSignificance: number
  createdAt: Timestamp
}

export interface SemanticMemory {
  id: string
  fact: string
  confidence: number
  source: 'stated' | 'inferred' | 'observed'
  firstKnown: Timestamp
  lastConfirmed: Timestamp
}

export interface SemanticMemoryInput {
  fact: string
  confidence?: number
  source?: 'stated' | 'inferred' | 'observed'
}

// ---- 自我认知 ----

export interface Habit {
  id: string
  description: string
  strength: number
  confirmations: number
  firstObserved: Timestamp
  lastConfirmed: Timestamp
}

export interface Belief {
  id: string
  content: string
  confidence: number
  formedFrom: string | null
  createdAt: Timestamp
}

// ---- 内心世界 ----

export type JournalType = 'reflection' | 'dream' | 'journal'

export interface InnerJournal {
  id: string
  type: JournalType
  content: string
  triggers: string[]
  createdAt: Timestamp
}

// ---- MCP 输出 ----

export interface AwakenOutput {
  behavioralContext: string
  relationshipContext: string
  relevantMemories: string[]
  emotions: Record<EmotionDimension, EmotionDimensionOutput>
  relationship: RelationshipOutput | null
}

export interface FeelInput {
  userId: string
  summary: string
  emotionalImpact?: Partial<EmotionVector>
  significantMoment?: string
  tags?: string[]
}

// ---- 配置 ----

export interface AnimaConfig {
  dataDir: string
  llm?: {
    baseUrl: string
    apiKey: string
    model: string
  }
  heartbeat?: {
    enabled: boolean
    emotionDecayIntervalMs: number
    relationshipFadeIntervalMs: number
    memoryFadeIntervalMs: number
    reflectionCron: string
    dreamCron: string
    growthCron: string
  }
}

export const DEFAULT_EMOTION_BASELINE: EmotionVector = {
  joy: 50,
  energy: 50,
  connection: 50,
  curiosity: 50,
  confidence: 50,
  tension: 30,
}

export const DEFAULT_CONFIG: AnimaConfig = {
  dataDir: '.anima',
  heartbeat: {
    enabled: true,
    emotionDecayIntervalMs: 60 * 60 * 1000,
    relationshipFadeIntervalMs: 6 * 60 * 60 * 1000,
    memoryFadeIntervalMs: 24 * 60 * 60 * 1000,
    reflectionCron: '0 22 * * *',
    dreamCron: '0 3 * * *',
    growthCron: '0 10 * * 0',
  },
}
