```typescript
// Result of client.execute()
interface ExecuteResult {
  rowsAffected: number
  lastInsertId?: number
}

// Result of client.database.execute()
interface DatabaseQueryResult {
  rows: unknown[]
  columns?: string[]
  rowsAffected: number
  lastInsertId?: number
}

interface Migration {
  name: string
  sql: string
}

interface MigrationResult {
  appliedCount: number
  alreadyAppliedCount: number
  appliedMigrations: string[]
}
```
