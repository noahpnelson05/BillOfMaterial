PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS projects (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL,
  client_name TEXT,
  description TEXT,
  location    TEXT,
  status      TEXT    NOT NULL DEFAULT 'draft'
                CHECK(status IN ('draft','in_progress','complete','cancelled')),
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS parts (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  sku             TEXT    UNIQUE,
  name            TEXT    NOT NULL,
  description     TEXT,
  category        TEXT    NOT NULL DEFAULT 'General',
  unit_of_measure TEXT    NOT NULL DEFAULT 'ea',
  unit_cost       REAL    NOT NULL DEFAULT 0,
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS bom_items (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id         INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  part_id            INTEGER NOT NULL REFERENCES parts(id) ON DELETE RESTRICT,
  quantity           REAL    NOT NULL DEFAULT 1 CHECK(quantity > 0),
  unit_cost_override REAL,
  notes              TEXT,
  sort_order         INTEGER NOT NULL DEFAULT 0
);

CREATE TRIGGER IF NOT EXISTS projects_updated_at
  AFTER UPDATE ON projects
  FOR EACH ROW
BEGIN
  UPDATE projects SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
  WHERE id = OLD.id;
END;

CREATE INDEX IF NOT EXISTS idx_bom_items_project ON bom_items(project_id);
CREATE INDEX IF NOT EXISTS idx_bom_items_part    ON bom_items(part_id);
CREATE INDEX IF NOT EXISTS idx_parts_category    ON parts(category);
