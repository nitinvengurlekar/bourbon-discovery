CREATE TABLE IF NOT EXISTS personal_bottle_tags (
  id TEXT PRIMARY KEY,
  bottle_id TEXT NOT NULL,
  tag TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'manual',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS my_shelf (
  id TEXT PRIMARY KEY,
  bottle_id TEXT NOT NULL,
  status TEXT NOT NULL,
  personal_rating REAL,
  owned_quantity INTEGER,
  open_bottle INTEGER,
  favorite INTEGER,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasting_notes (
  id TEXT PRIMARY KEY,
  bottle_id TEXT NOT NULL,
  date TEXT,
  rating REAL,
  nose TEXT,
  palate TEXT,
  finish TEXT,
  flavor_tags TEXT NOT NULL DEFAULT '[]',
  would_buy_again INTEGER,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS store_finds (
  id TEXT PRIMARY KEY,
  bottle_name TEXT NOT NULL,
  matched_bottle_id TEXT,
  store_name TEXT,
  price REAL,
  proof REAL,
  size TEXT,
  seen_date TEXT,
  decision TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sync_queue (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  operation TEXT NOT NULL,
  payload TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  synced_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_personal_bottle_tags_bottle_id ON personal_bottle_tags (bottle_id);
CREATE INDEX IF NOT EXISTS idx_my_shelf_bottle_id ON my_shelf (bottle_id);
CREATE INDEX IF NOT EXISTS idx_tasting_notes_bottle_id ON tasting_notes (bottle_id);
CREATE INDEX IF NOT EXISTS idx_store_finds_matched_bottle_id ON store_finds (matched_bottle_id);
CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON sync_queue (status);

