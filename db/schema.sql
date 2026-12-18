-- Sonu Chowmin Dukan - Sonu AI PostgreSQL Schema
-- Supports session conversation memory, opt-in preferences, and configurable retention.

CREATE TABLE IF NOT EXISTS ai_sessions (
  id UUID PRIMARY KEY,
  preferred_language VARCHAR(32) NOT NULL DEFAULT 'hinglish',
  proactive_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  memory_consent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days')
);

CREATE TABLE IF NOT EXISTS ai_messages (
  id UUID PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES ai_sessions(id) ON DELETE CASCADE,
  role VARCHAR(16) NOT NULL CHECK (role IN ('user', 'assistant', 'tool')),
  content TEXT NOT NULL,
  language_detected VARCHAR(32),
  tool_calls JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_messages_session_created
  ON ai_messages (session_id, created_at);

CREATE TABLE IF NOT EXISTS ai_preferences (
  session_id UUID PRIMARY KEY REFERENCES ai_sessions(id) ON DELETE CASCADE,
  dietary_preference VARCHAR(24),
  budget_inr INTEGER,
  recently_viewed_ids TEXT[] DEFAULT ARRAY[]::TEXT[],
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_order_drafts (
  id UUID PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES ai_sessions(id) ON DELETE CASCADE,
  items JSONB NOT NULL,
  total_inr INTEGER NOT NULL CHECK (total_inr >= 0),
  order_type VARCHAR(16) NOT NULL CHECK (order_type IN ('pickup', 'delivery')),
  status VARCHAR(24) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
