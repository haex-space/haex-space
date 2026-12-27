```typescript
// execute(sql: string, params?: unknown[]): Promise<{ rowsAffected: number; lastInsertId?: number }>
// Executes a single INSERT, UPDATE or DELETE statement

const tableName = client.getTableName('users')

// INSERT
const result = await client.execute(
  `INSERT INTO ${tableName} (id, name, email) VALUES (?, ?, ?)`,
  [crypto.randomUUID(), 'John Doe', 'john@example.com']
)
console.log('Last insert ID:', result.lastInsertId)
console.log('Rows affected:', result.rowsAffected)

// UPDATE
await client.execute(
  `UPDATE ${tableName} SET name = ? WHERE id = ?`,
  ['Jane Doe', userId]
)

// DELETE
await client.execute(`DELETE FROM ${tableName} WHERE id = ?`, [userId])

// CREATE TABLE and ALTER TABLE are rejected here. Create and change
// tables with migrations (see below).
```
