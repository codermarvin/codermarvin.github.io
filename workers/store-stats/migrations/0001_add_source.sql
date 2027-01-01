CREATE TABLE IF NOT EXISTS store_hits_new (
  app TEXT NOT NULL,
  country TEXT NOT NULL,
  os TEXT NOT NULL,
  device TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'Unknown',
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (app, country, os, device, source)
);

INSERT INTO store_hits_new (app, country, os, device, source, count, updated_at)
SELECT app, country, os, device, 'Unknown', count, updated_at
FROM store_hits;

DROP TABLE store_hits;

ALTER TABLE store_hits_new RENAME TO store_hits;

CREATE INDEX IF NOT EXISTS idx_store_hits_app ON store_hits(app);
