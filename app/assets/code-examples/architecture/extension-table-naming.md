```sql
-- Extension table naming convention
<publicKey>__<extensionName>__<tableName>

-- publicKey:     the publisher's Ed25519 key, 64 lowercase hex characters
-- extensionName: lowercase letters, digits and "-", starting with a letter
-- none of the three parts contains "__"

-- Examples for an extension called "notes":
b4401f13f65e576b0a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f6071__notes__entries
b4401f13f65e576b0a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f6071__notes__tags

-- You rarely type the prefix yourself: the SDK builds table names for you (getTableName).
```
