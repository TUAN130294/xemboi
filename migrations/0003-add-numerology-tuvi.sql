-- Migration 0003: Add numerology_readings and tuvi_readings tables

CREATE TABLE IF NOT EXISTS numerology_readings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  date_of_birth TEXT NOT NULL,
  life_path_number INTEGER NOT NULL,
  destiny_number INTEGER NOT NULL,
  soul_urge_number INTEGER NOT NULL,
  personality_number INTEGER NOT NULL,
  calculation_result TEXT NOT NULL,
  ai_interpretation TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_numerology_user ON numerology_readings(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS tuvi_readings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  date_of_birth TEXT NOT NULL,
  birth_hour_index INTEGER NOT NULL,
  gender TEXT NOT NULL CHECK(gender IN ('male','female')),
  chart_data TEXT NOT NULL,
  ai_interpretation TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tuvi_user ON tuvi_readings(user_id, created_at DESC);
