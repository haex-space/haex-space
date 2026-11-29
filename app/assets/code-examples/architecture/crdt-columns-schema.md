```sql
-- haex-crdt adds three columns to every synced table. All of them end in
-- _no_sync, so they are never sent to other devices as data themselves.
haex_hlc_no_sync          TEXT,                        -- HLC of the transaction that last wrote the row
haex_column_hlcs_no_sync  TEXT NOT NULL DEFAULT '{}',  -- JSON object: HLC of the last write per column
haex_column_sigs_no_sync  TEXT NOT NULL DEFAULT '{}'   -- reserved for per-column signatures, unused in haex-vault

-- There is no tombstone column. Deletes are logged in haex_deleted_rows
-- by a BEFORE DELETE trigger and replicated through sync.
```
