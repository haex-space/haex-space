```sql
-- Looking at the CRDT columns of a row (for example in a copy of a vault database)
SELECT id, title, haex_hlc_no_sync, haex_column_hlcs_no_sync
FROM notes
WHERE id = 'abc-123';

-- Result:
-- id:                       "abc-123"
-- title:                    "Groceries"
-- haex_hlc_no_sync:         "7688412061581208576/ee3329b2f1db618d0e4972d7a4114dc4"
-- haex_column_hlcs_no_sync: '{"title":"7688412039106381824/1100ffeeddccbbaa9f4d0a6bf7234e8a",
--                             "body":"7688412061581208576/ee3329b2f1db618d0e4972d7a4114dc4"}'

-- Extension SQL cannot read or write these columns by name; haex-vault refuses
-- statements that mention haex_* columns.
```
