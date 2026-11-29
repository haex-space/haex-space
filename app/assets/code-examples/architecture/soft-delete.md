```sql
-- haex-vault does NOT add a tombstone column to your tables.
DELETE FROM notes WHERE id = 'abc-123';

-- A BEFORE DELETE trigger records the delete in haex_deleted_rows first.
-- That table is synced, so the delete travels like any other change:
--   table_name        = 'notes'
--   row_pks           = '{"id":"abc-123"}'
--   haex_hlc_no_sync  = '<current HLC>'

-- Rows that exist are alive: no "WHERE deleted = 0" filter is needed.
-- A device that receives the marker deletes the row, unless the row has a
-- newer HLC than the marker (it was written after the delete).

-- Markers older than 90 days are removed. A device that was away for longer
-- takes a full snapshot instead of replaying changes.
```
