```typescript
// client.database.delete(table: string, where: string, whereParams?: unknown[]): Promise<number>
// Helper for deleting records, returns rows deleted

const tableName = client.getTableName('users')
const sessionsTable = client.getTableName('sessions')

const rowsDeleted = await client.database.delete(tableName, 'id = ?', [userId])

// Delete multiple
await client.database.delete(sessionsTable, 'expires_at < ?', [Date.now()])
```
