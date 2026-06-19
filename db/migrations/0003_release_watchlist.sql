CREATE TABLE IF NOT EXISTS release_watchlist (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand_family TEXT,
  style TEXT,
  producer_id TEXT,
  related_bottle_id TEXT,
  release_year INTEGER NOT NULL,
  expected_release_month TEXT,
  proof REAL,
  age_statement TEXT,
  msrp REAL,
  priority TEXT NOT NULL DEFAULT 'medium',
  status TEXT NOT NULL DEFAULT 'expected',
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL,
  source_notes TEXT,
  reason TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_release_watchlist_producer_id ON release_watchlist (producer_id);
CREATE INDEX IF NOT EXISTS idx_release_watchlist_release_year ON release_watchlist (release_year);
CREATE INDEX IF NOT EXISTS idx_release_watchlist_priority ON release_watchlist (priority);
