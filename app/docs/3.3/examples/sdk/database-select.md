```typescript
// select<T>(sql: string, params?: unknown[]): Promise<T[]>
// Alias for query() - use whichever you prefer

const postsTable = client.getTableName('posts')

const posts = await client.select<[string, string, number]>(
  `SELECT id, title, created_at FROM ${postsTable} WHERE author_id = ? ORDER BY created_at DESC`,
  [authorId]
)
```
