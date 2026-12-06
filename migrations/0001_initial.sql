CREATE TABLE IF NOT EXISTS cms_content (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  draft_json TEXT NOT NULL,
  published_json TEXT,
  draft_updated_at TEXT NOT NULL,
  published_at TEXT,
  published_version INTEGER NOT NULL DEFAULT 0,
  updated_by TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cms_revisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  version INTEGER NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('publish', 'rollback')),
  content_json TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cms_revisions_created_at
  ON cms_revisions(created_at DESC);

CREATE TABLE IF NOT EXISTS cms_activity (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  details TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cms_activity_created_at
  ON cms_activity(created_at DESC);
