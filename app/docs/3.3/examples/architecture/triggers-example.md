```sql
-- haex-crdt installs three triggers per synced table, simplified here.
-- Naming convention: z_dirty_{TABLE}_{insert|update|delete}
-- Insert and update only fire for writes that carry an HLC. All three are
-- switched off while changes from another device are being applied.

-- INSERT: stamp every tracked column with the HLC of the transaction, sign
-- it and mark the table as having local changes.
CREATE TRIGGER "z_dirty_notes_insert" AFTER INSERT ON "notes" ... BEGIN
  UPDATE "notes"
  SET haex_column_hlcs_no_sync = json_object('title', NEW.haex_hlc_no_sync, 'body', NEW.haex_hlc_no_sync)
  WHERE "id" = NEW."id";

  INSERT INTO haex_crdt_dirty_tables_no_sync (table_name, last_modified)
  VALUES ('notes', datetime('now'))
  ON CONFLICT (table_name) DO UPDATE SET last_modified = excluded.last_modified;
END;

-- UPDATE: for each tracked column that really changed, store the new HLC.
CREATE TRIGGER "z_dirty_notes_update" AFTER UPDATE OF "title", "body" ON "notes" ... BEGIN
  UPDATE "notes"
  SET haex_column_hlcs_no_sync = json_set(COALESCE(haex_column_hlcs_no_sync, '{}'), '$.title', NEW.haex_hlc_no_sync)
  WHERE "id" = NEW."id" AND NEW."title" COLLATE BINARY IS NOT OLD."title";
  -- ... the same for "body", then the dirty-table upsert
END;

-- DELETE: log the deleted row in haex_deleted_rows before it disappears.
CREATE TRIGGER "z_dirty_notes_delete" BEFORE DELETE ON "notes" ... BEGIN
  INSERT INTO haex_deleted_rows (id, table_name, row_pks, haex_hlc_no_sync, haex_column_hlcs_no_sync)
  VALUES (gen_uuid(), 'notes', json_object('id', OLD."id"), current_hlc(), '{}');
  -- ... then mark haex_deleted_rows as having local changes
END;
```
