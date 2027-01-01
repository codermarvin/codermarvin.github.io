CREATE TABLE IF NOT EXISTS store_hits (
  app TEXT NOT NULL,
  country TEXT NOT NULL,
  os TEXT NOT NULL,
  device TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'Unknown',
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (app, country, os, device, source)
);

CREATE INDEX IF NOT EXISTS idx_store_hits_app ON store_hits(app);
