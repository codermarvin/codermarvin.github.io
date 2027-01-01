PRAGMA defer_foreign_keys=TRUE;
CREATE TABLE store_hits (
  app TEXT NOT NULL,
  country TEXT NOT NULL,
  os TEXT NOT NULL,
  device TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (app, country, os, device)
);
INSERT INTO "store_hits" ("app","country","os","device","count","updated_at") VALUES('fsr','PH','macOS','Desktop',1,'2026-12-29T02:48:11.699Z');
INSERT INTO "store_hits" ("app","country","os","device","count","updated_at") VALUES('mustardseed','PH','Android','Mobile',58,'2027-01-01T02:46:25.833Z');
INSERT INTO "store_hits" ("app","country","os","device","count","updated_at") VALUES('fsr','PH','iOS','Mobile',9,'2026-12-31T00:42:48.384Z');
INSERT INTO "store_hits" ("app","country","os","device","count","updated_at") VALUES('fsr','PH','Android','Mobile',2,'2026-12-31T08:42:15.496Z');
INSERT INTO "store_hits" ("app","country","os","device","count","updated_at") VALUES('mustardseed','SE','Android','Tablet',1,'2026-12-30T06:26:34.936Z');
INSERT INTO "store_hits" ("app","country","os","device","count","updated_at") VALUES('mustardseed','PH','iOS','Mobile',48,'2027-01-01T02:37:26.030Z');
INSERT INTO "store_hits" ("app","country","os","device","count","updated_at") VALUES('mustardseed','PH','Android','Tablet',2,'2026-12-31T08:39:39.116Z');
INSERT INTO "store_hits" ("app","country","os","device","count","updated_at") VALUES('mustardseed','CA','iOS','Mobile',1,'2026-12-31T07:25:13.710Z');
CREATE INDEX idx_store_hits_app ON store_hits(app);
