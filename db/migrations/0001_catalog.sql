CREATE TABLE IF NOT EXISTS bottles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand_family TEXT,
  style TEXT,
  proof REAL,
  age_statement TEXT,
  msrp REAL,
  typical_price REAL,
  mash_bill TEXT,
  mash_bill_family TEXT,
  mash_bill_type TEXT,
  corn_pct REAL,
  rye_pct REAL,
  wheat_pct REAL,
  malted_barley_pct REAL,
  other_grain_pct REAL,
  mash_bill_confidence TEXT,
  mash_bill_source TEXT,
  mash_bill_notes TEXT,
  flavor_tags TEXT NOT NULL DEFAULT '[]',
  notes TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS producers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  parent_entity_id TEXT,
  location TEXT,
  notes TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS distilleries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  producer_id TEXT,
  location TEXT,
  notes TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bottle_relationships (
  id TEXT PRIMARY KEY,
  bottle_id TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  relationship_type TEXT NOT NULL,
  confidence TEXT NOT NULL,
  source_notes TEXT,
  last_verified TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_bottle_relationships_bottle_id ON bottle_relationships (bottle_id);
CREATE INDEX IF NOT EXISTS idx_bottle_relationships_entity_id ON bottle_relationships (entity_id);
CREATE INDEX IF NOT EXISTS idx_bottles_name ON bottles (name);
CREATE INDEX IF NOT EXISTS idx_producers_name ON producers (name);

