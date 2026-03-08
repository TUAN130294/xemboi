-- Migration: 0001-initial-schema
-- Tarot VN: D1 database schema

CREATE TABLE IF NOT EXISTS cards (
  id INTEGER PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_vi TEXT NOT NULL,
  arcana TEXT NOT NULL CHECK(arcana IN ('major', 'minor')),
  suit TEXT CHECK(suit IN ('cups', 'wands', 'swords', 'pentacles')),
  number INTEGER NOT NULL,
  image_key TEXT NOT NULL,
  meaning_upright_vi TEXT NOT NULL,
  meaning_reversed_vi TEXT NOT NULL,
  meaning_upright_en TEXT NOT NULL,
  meaning_reversed_en TEXT NOT NULL,
  keywords_vi TEXT DEFAULT '[]',
  keywords_en TEXT DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS readings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  spread_type TEXT NOT NULL CHECK(spread_type IN ('one_card','three_card','yes_no','celtic_cross')),
  question TEXT,
  cards_drawn TEXT NOT NULL,
  ai_interpretation TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_readings_user ON readings(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS daily_reads (
  user_id TEXT NOT NULL,
  date TEXT NOT NULL,
  count INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, date)
);

CREATE TABLE IF NOT EXISTS journal (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  reading_id TEXT REFERENCES readings(id),
  note TEXT,
  mood TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_journal_user ON journal(user_id, created_at DESC);
