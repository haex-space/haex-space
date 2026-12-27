```typescript
// client.database.insert(table: string, data: Record<string, unknown>): Promise<number>
// Helper for inserting a record, returns the last insert ID

const tableName = client.getTableName('users')

const id = await client.database.insert(tableName, {
  id: crypto.randomUUID(),
  name: 'John Doe',
  email: 'john@example.com',
  created_at: new Date().toISOString()
})
```
