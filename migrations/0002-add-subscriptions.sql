-- Migration: 0002-add-subscriptions
-- Tarot VN: subscriptions table for premium plan tracking

CREATE TABLE IF NOT EXISTS subscriptions (
  user_id TEXT PRIMARY KEY,
  plan TEXT NOT NULL DEFAULT 'free',
  expires_at DATETIME,
  stripe_customer_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
