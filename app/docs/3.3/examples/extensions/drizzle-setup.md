```typescript
// src/database/schema.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { getTableName } from '@haex-space/vault-sdk'
import manifest from '../../haextension/manifest.json'
import pkg from '../../package.json'

// Drizzle does not add the prefix: the schema carries the full table name.
const tableName = (name: string) => getTableName(manifest.publicKey, pkg.name, name)

export const notes = sqliteTable(tableName('notes'), {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  body: text('body'),
  updatedAt: integer('updated_at').notNull(),
})
```

```typescript
import * as schema from './database/schema'

// After `await client.ready()`: returns a Drizzle instance bound to the host's database bridge
const db = client.initializeDatabase(schema)

await db.insert(schema.notes).values({
  id: crypto.randomUUID(),
  title: 'First note',
  updatedAt: Date.now(),
})

const allNotes = await db.select().from(schema.notes)
```
