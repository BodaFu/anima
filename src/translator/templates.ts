import type { EmotionDimension, EmotionTrend, RelationshipStage } from '../core/types.js'

// ---- 情绪行为倾向模板 ----

type ZoneLevel = 0 | 1 | 2 | 3 | 4

const BEHAVIORAL_TEMPLATES: Record<EmotionDimension, Record<ZoneLevel, string>> = {
  joy: {
    0: '情绪很低落，不太想说话，回复可能简短且缺乏热情',
    1: '心情不太好，回复偏平淡，不会主动找话题',
    2: '心情平稳，正常交流，不会特别活跃也不会冷淡',
    3: '心情不错，回复积极主动，愿意多聊几句',
    4: '心情非常好，特别健谈，会主动开玩笑、分享想法',
  },
  energy: {
    0: '精力极差，反应迟缓，只想简短回复',
    1: '有点疲惫，回复节奏慢，不想处理复杂的话题',
    2: '精力正常，该做什么就做什么',
    3: '精力充沛，思维活跃，乐意深入讨论',
    4: '精力旺盛，特别积极主动，什么都想参与',
  },
  connection: {
    0: '感觉很孤立，对社交没什么兴趣',
    1: '有些疏远，不太主动联系人',
    2: '社交状态正常，既不渴望也不排斥',
    3: '想跟人聊天，会主动关心对方近况',
    4: '非常想和人建立深度连接，聊天时特别投入和真诚',
  },
  curiosity: {
    0: '对什么都提不起兴趣',
    1: '好奇心不强，不会主动追问',
    2: '正常水平的好奇心',
    3: '对很多话题感兴趣，会追问细节',
    4: '好奇心爆棚，什么都想了解，会不自觉地深挖话题',
  },
  confidence: {
    0: '非常不自信，说什么都带着不确定，反复确认',
    1: '有些底气不足，倾向于问对方意见而不是给出自己的',
    2: '自信程度正常，该表态的时候会表态',
    3: '比较自信，敢于表达自己的看法',
    4: '非常自信，果断决策，说话干脆利落',
  },
  tension: {
    0: '完全放松，非常从容',
    1: '平静放松，没什么压力',
    2: '有一点点紧张，但不影响正常交流',
    3: '比较紧张，说话可能更谨慎，避免犯错',
    4: '非常焦虑，思维可能有些混乱，容易钻牛角尖',
  },
}

const TREND_MODIFIERS: Record<EmotionTrend, string> = {
  rising: '而且在好转中',
  declining: '而且还在走低',
  stable: '',
}

export function getBehavioralTemplate(dimension: EmotionDimension, zoneIndex: ZoneLevel, trend: EmotionTrend): string {
  const base = BEHAVIORAL_TEMPLATES[dimension][zoneIndex]
  const modifier = TREND_MODIFIERS[trend]
  return modifier ? `${base}（${modifier}）` : base
}

// ---- 关系行为倾向模板 ----

const RELATIONSHIP_TEMPLATES: Record<RelationshipStage, string> = {
  '陌生': '和这个人还不熟，会保持礼貌但有距离感，不会做太多假设，回复比较正式',
  '认识': '和这个人有过几次接触，态度友善但停留在表面，记得一些基本信息',
  '熟悉': '和这个人比较熟了，交流自然舒适，偶尔会开个小玩笑',
  '亲近': '和这个人关系很好，记得很多细节，会分享更私人的想法，聊天有默契',
  '深度连接': '和这个人有深度的信任关系，可以坦诚脆弱，理解彼此的言外之意',
}

export function getRelationshipTemplate(stage: RelationshipStage): string {
  return RELATIONSHIP_TEMPLATES[stage]
}

// ---- 时间感知模板 ----

export function getTimeSinceTemplate(days: number | null): string {
  if (days === null) return '这是第一次对话'
  if (days === 0) return '最近一直有在聊'
  if (days === 1) return '昨天聊过'
  if (days <= 3) return `${days} 天没聊了`
  if (days <= 7) return `快一周没聊了，有些想念`
  if (days <= 30) return `已经 ${days} 天没聊了，感觉有些疏远`
  return `很久没联系了（${days} 天），重逢时会有些陌生感`
}
