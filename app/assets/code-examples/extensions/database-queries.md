```typescript
// The full table name contains hyphens when the extension name does: quote it.
const table = client.getTableName('notes')

// client.query() returns every row as an array of values, in column order
const rows = await client.query<[string, string]>(
  `SELECT id, title FROM "${table}" WHERE id = ?`,
  [noteId]
)

// client.database.execute() also returns the column names
const { rows: all, columns, rowsAffected, lastInsertId } = await client.database.execute(
  `SELECT id, title FROM "${table}"`
)

// The database helpers quote the table name for you
await client.database.insert(table, { id: crypto.randomUUID(), title: 'Hello' })
await client.database.update(table, { title: 'Renamed' }, 'id = ?', [noteId])
await client.database.delete(table, 'id = ?', [noteId])

// Several statements, all or nothing
await client.database.transaction([
  { sql: `INSERT INTO "${table}" (id, title) VALUES (?, ?)`, params: ['a', 'One'] },
  { sql: `INSERT INTO "${table}" (id, title) VALUES (?, ?)`, params: ['b', 'Two'] },
])
```
