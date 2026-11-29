```typescript
import { sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { eq, desc } from 'drizzle-orm'
import { getTableName } from '@haex-space/vault-sdk'
import manifest from '../haextension/manifest.json'
import pkg from '../package.json'

// Define schema: table names must carry your extension's prefix
const tableName = (name: string) => getTableName(manifest.publicKey, pkg.name, name)

const users = sqliteTable(tableName('users'), {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').unique(),
  role: text('role').default('user'),
  createdAt: text('created_at')
})

// Initialize Drizzle
const db = client.initializeDatabase({ users })

// Type-safe queries
const allUsers = await db.select().from(users)

const admins = await db
  .select()
  .from(users)
  .where(eq(users.role, 'admin'))
  .orderBy(desc(users.createdAt))

// Insert
await db.insert(users).values({
  id: crypto.randomUUID(),
  name: 'John',
  email: 'john@example.com'
})

// Update
await db
  .update(users)
  .set({ role: 'admin' })
  .where(eq(users.id, userId))

// Delete
await db.delete(users).where(eq(users.id, userId))
```
