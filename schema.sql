-- ============================================================================
-- YOUTUBER FIGHT — PostgreSQL Production Schema
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users & Authentication
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(32) NOT NULL UNIQUE,
  email VARCHAR(255) UNIQUE,
  password_hash TEXT,
  google_sub VARCHAR(255) UNIQUE,
  is_guest BOOLEAN NOT NULL DEFAULT FALSE,
  avatar_id VARCHAR(64) NOT NULL DEFAULT 'avatar_roast',
  title VARCHAR(64) NOT NULL DEFAULT 'Rookie Creator',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Player Progression & Ranked Stats
CREATE TABLE IF NOT EXISTS player_stats (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1),
  coins INTEGER NOT NULL DEFAULT 500 CHECK (coins >= 0),
  rank_points INTEGER NOT NULL DEFAULT 1000 CHECK (rank_points >= 0),
  rank_tier VARCHAR(24) NOT NULL DEFAULT 'Bronze',
  matches_played INTEGER NOT NULL DEFAULT 0,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  win_streak INTEGER NOT NULL DEFAULT 0,
  best_streak INTEGER NOT NULL DEFAULT 0,
  knockouts INTEGER NOT NULL DEFAULT 0,
  career_stage INTEGER NOT NULL DEFAULT 1,
  highest_combo INTEGER NOT NULL DEFAULT 0,
  total_damage_dealt INTEGER NOT NULL DEFAULT 0
);

-- 3. Unlocked Fighters
CREATE TABLE IF NOT EXISTS unlocked_fighters (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  fighter_id VARCHAR(64) NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unlock_source VARCHAR(32) NOT NULL DEFAULT 'starter',
  PRIMARY KEY (user_id, fighter_id)
);

-- 4. Cosmetic Inventory (Skins, Costumes, Emotes, Victory Animations)
CREATE TABLE IF NOT EXISTS user_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id VARCHAR(64) NOT NULL,
  item_type VARCHAR(32) NOT NULL, -- 'skin' | 'costume' | 'emote' | 'victory_anim'
  fighter_id VARCHAR(64),
  equipped BOOLEAN NOT NULL DEFAULT FALSE,
  acquired_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, item_id)
);

-- 5. Match History (Server-Authoritative Verified Records)
CREATE TABLE IF NOT EXISTS match_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mode VARCHAR(32) NOT NULL, -- 'quick' | 'friends' | 'career' | 'tournament' | 'ranked'
  arena_id VARCHAR(64) NOT NULL,
  p1_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  p2_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  p1_fighter_id VARCHAR(64) NOT NULL,
  p2_fighter_id VARCHAR(64) NOT NULL,
  winner_slot SMALLINT CHECK (winner_slot IN (1, 2)),
  p1_rounds_won SMALLINT NOT NULL DEFAULT 0,
  p2_rounds_won SMALLINT NOT NULL DEFAULT 0,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  xp_awarded_p1 INTEGER NOT NULL DEFAULT 0,
  coins_awarded_p1 INTEGER NOT NULL DEFAULT 0,
  rank_delta_p1 INTEGER NOT NULL DEFAULT 0,
  rank_delta_p2 INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_match_history_p1 ON match_history(p1_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_match_history_p2 ON match_history(p2_user_id, created_at DESC);

-- 6. Achievements & Daily Missions
CREATE TABLE IF NOT EXISTS user_achievements (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id VARCHAR(64) NOT NULL,
  progress INTEGER NOT NULL DEFAULT 0,
  unlocked BOOLEAN NOT NULL DEFAULT FALSE,
  unlocked_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, achievement_id)
);

CREATE TABLE IF NOT EXISTS user_daily_missions (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mission_id VARCHAR(64) NOT NULL,
  mission_date DATE NOT NULL DEFAULT CURRENT_DATE,
  progress INTEGER NOT NULL DEFAULT 0,
  target INTEGER NOT NULL DEFAULT 1,
  claimed BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (user_id, mission_id, mission_date)
);

-- 7. Tournaments
CREATE TABLE IF NOT EXISTS tournaments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(96) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'open', -- 'open' | 'active' | 'completed'
  max_players SMALLINT NOT NULL DEFAULT 8,
  entry_fee_coins INTEGER NOT NULL DEFAULT 0,
  prize_pool_coins INTEGER NOT NULL DEFAULT 1500,
  arena_id VARCHAR(64) NOT NULL DEFAULT 'championship_arena',
  bracket_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  winner_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS tournament_participants (
  tournament_id UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  fighter_id VARCHAR(64) NOT NULL,
  seed SMALLINT NOT NULL,
  eliminated BOOLEAN NOT NULL DEFAULT FALSE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (tournament_id, user_id)
);

-- 8. Leaderboard Materialized / Live View
CREATE OR REPLACE VIEW global_leaderboard AS
SELECT
  u.id AS user_id,
  u.username,
  u.avatar_id,
  u.title,
  u.is_guest,
  ps.level,
  ps.xp,
  ps.rank_points,
  ps.rank_tier,
  ps.matches_played,
  ps.wins,
  ps.losses,
  ps.best_streak,
  ps.knockouts,
  RANK() OVER (ORDER BY ps.rank_points DESC, ps.wins DESC, ps.xp DESC) AS global_rank
FROM users u
JOIN player_stats ps ON ps.user_id = u.id;
