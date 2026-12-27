```sql
-- Every statement of an extension runs in the host. The frame never
-- touches the database itself.

-- Own table: always allowed.
SELECT * FROM <prefix>__entries WHERE id = ?;

-- Table of another installed extension: allowed with a database permission
-- (read to select, readWrite to change). Without one, haex-vault asks you.
SELECT * FROM <otherPrefix>__people;

-- Core table: refused without asking, whatever has been granted.
SELECT * FROM preferences;

-- Also refused:
INSERT OR REPLACE INTO <prefix>__entries (id, title) VALUES (?, ?);  -- not allowed
SELECT 1; SELECT 2;                                                  -- one statement at a time
CREATE TABLE <prefix>__more (id TEXT PRIMARY KEY);                   -- schema changes only via bundle migrations
SELECT load_extension('x');                                          -- function not on the allowlist
```
