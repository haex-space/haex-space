```sql
-- Created by haex-crdt in every vault database (excerpt).

-- Local only (never synced):
CREATE TABLE haex_crdt_configs_no_sync (        -- clock state and settings of this device
  key   TEXT PRIMARY KEY NOT NULL,
  type  TEXT NOT NULL,
  value TEXT NOT NULL
);
CREATE TABLE haex_crdt_dirty_tables_no_sync (   -- tables with local changes
  table_name    TEXT PRIMARY KEY NOT NULL,
  last_modified TEXT
);

-- Synced like any other CRDT table: the delete log.
CREATE TABLE haex_deleted_rows (
  id                        TEXT PRIMARY KEY NOT NULL,
  table_name                TEXT NOT NULL,
  row_pks                   TEXT NOT NULL,        -- JSON: primary key columns of the deleted row
  haex_hlc_no_sync          TEXT,
  haex_column_hlcs_no_sync  TEXT NOT NULL DEFAULT '{}',
  haex_column_sigs_no_sync  TEXT NOT NULL DEFAULT '{}'
);
```
