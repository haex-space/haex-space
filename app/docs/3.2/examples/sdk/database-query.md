```typescript
// query<T>(sql: string, params?: unknown[]): Promise<T[]>
// Executes a SELECT query. Every row is an array of values in column order,
// so name the columns you select and type the row as a tuple.

const tableName = client.getTableName('users')

const users = await client.query<[string, string]>(
  `SELECT id, name FROM ${tableName}`
)
for (const [id, name] of users) {
  console.log(id, name)
}

// With parameters
const [user] = await client.query<[string, string]>(
  `SELECT id, name FROM ${tableName} WHERE id = ?`,
  [userId]
)

// Counting rows
const [[total]] = await client.query<[number]>(
  `SELECT COUNT(*) FROM ${tableName} WHERE role = ? AND active = ?`,
  ['admin', true]
)
```
