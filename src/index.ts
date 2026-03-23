export { Anima } from './anima.js'
export { createMcpServer, startMcpStdio } from './interface/mcp/server.js'
export { startHeartbeat } from './heartbeat/index.js'

export type {
  AnimaConfig,
  Identity,
  IdentityInput,
  EmotionVector,
  EmotionDimension,
  EmotionDimensionOutput,
  EmotionTrend,
  EmotionState,
  EmotionShift,
  Relationship,
  RelationshipInput,
  RelationshipStage,
  RelationshipOutput,
  Milestone,
  MilestoneType,
  EpisodicMemory,
  EpisodicMemoryInput,
  NarrativeMemory,
  SemanticMemory,
  SemanticMemoryInput,
  Habit,
  Belief,
  InnerJournal,
  JournalType,
  AwakenOutput,
  FeelInput,
} from './core/types.js'
