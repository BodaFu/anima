export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS identity (
  id INTEGER PRIMARY KEY DEFAULT 1,
  name TEXT NOT NULL,
  role TEXT,
  personality_traits TEXT DEFAULT '[]',
  values_list TEXT DEFAULT '[]',
  speaking_style TEXT,
  emotional_baseline TEXT DEFAULT '{}',
  backstory TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS emotion_state (
  id INTEGER PRIMARY KEY DEFAULT 1,
  joy INTEGER NOT NULL DEFAULT 50,
  energy INTEGER NOT NULL DEFAULT 50,
  connection INTEGER NOT NULL DEFAULT 50,
  curiosity INTEGER NOT NULL DEFAULT 50,
  confidence INTEGER NOT NULL DEFAULT 50,
  tension INTEGER NOT NULL DEFAULT 30,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS emotion_shifts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dimension TEXT NOT NULL,
  old_value INTEGER NOT NULL,
  new_value INTEGER NOT NULL,
  delta INTEGER NOT NULL,
  cause TEXT NOT NULL,
  timestamp TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS relationships (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  depth INTEGER NOT NULL DEFAULT 1,
  trust_domains TEXT DEFAULT '{}',
  interaction_patterns TEXT DEFAULT '{}',
  last_interaction TEXT,
  total_interactions INTEGER NOT NULL DEFAULT 0,
  first_met TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS milestones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  relationship_id TEXT NOT NULL REFERENCES relationships(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  emotional_weight INTEGER NOT NULL DEFAULT 50,
  timestamp TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS episodic_memories (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  summary TEXT NOT NULL,
  emotional_color TEXT DEFAULT '{}',
  significance INTEGER NOT NULL DEFAULT 50,
  tags TEXT DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_recalled TEXT
);

CREATE TABLE IF NOT EXISTS narrative_memories (
  id TEXT PRIMARY KEY,
  story TEXT NOT NULL,
  related_episodes TEXT DEFAULT '[]',
  theme TEXT NOT NULL,
  emotional_significance INTEGER NOT NULL DEFAULT 50,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS semantic_memories (
  id TEXT PRIMARY KEY,
  fact TEXT NOT NULL,
  confidence INTEGER NOT NULL DEFAULT 70,
  source TEXT NOT NULL DEFAULT 'stated',
  first_known TEXT NOT NULL DEFAULT (datetime('now')),
  last_confirmed TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS habits (
  id TEXT PRIMARY KEY,
  description TEXT NOT NULL,
  strength INTEGER NOT NULL DEFAULT 1,
  confirmations INTEGER NOT NULL DEFAULT 1,
  first_observed TEXT NOT NULL DEFAULT (datetime('now')),
  last_confirmed TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS beliefs (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  confidence INTEGER NOT NULL DEFAULT 50,
  formed_from TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS inner_journal (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('reflection', 'dream', 'journal')),
  content TEXT NOT NULL,
  triggers TEXT DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS heartbeat_state (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_emotion_shifts_timestamp ON emotion_shifts(timestamp);
CREATE INDEX IF NOT EXISTS idx_milestones_relationship ON milestones(relationship_id);
CREATE INDEX IF NOT EXISTS idx_episodic_user ON episodic_memories(user_id);
CREATE INDEX IF NOT EXISTS idx_episodic_significance ON episodic_memories(significance);
CREATE INDEX IF NOT EXISTS idx_semantic_confidence ON semantic_memories(confidence);
CREATE INDEX IF NOT EXISTS idx_journal_type ON inner_journal(type);
CREATE INDEX IF NOT EXISTS idx_journal_created ON inner_journal(created_at);
`
