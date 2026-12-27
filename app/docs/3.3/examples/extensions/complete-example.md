```json
// haextension/manifest.json
{
  "name": "notes",
  "version": "1.0.0",
  "publicKey": "<64 hex characters from haextension/public.key>",
  "migrationsDir": "database/migrations",
  "permissions": { "database": [] }
}
```

```json
// haextension.config.json: where `haex sign` finds the migrations
{
  "build": {
    "distDir": "dist",
    "migrationsSourceDir": "src/database/migrations"
  }
}
```

```typescript
// src/database/schema.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { getTableName } from '@haex-space/vault-sdk'
import manifest from '../../haextension/manifest.json'
import pkg from '../../package.json'

const tableName = (name: string) => getTableName(manifest.publicKey, pkg.name, name)

export const notes = sqliteTable(tableName('notes'), {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  body: text('body'),
  updatedAt: integer('updated_at').notNull(),
})
```

```sql
-- src/database/migrations/0000_notes.sql (created by drizzle-kit generate)
CREATE TABLE `<publicKey>__notes__notes` (
  `id` text PRIMARY KEY NOT NULL,
  `title` text NOT NULL,
  `body` text,
  `updated_at` integer NOT NULL
);
```

```vue
<!-- src/App.vue -->
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { desc, eq } from 'drizzle-orm'
import type { SqliteRemoteDatabase } from 'drizzle-orm/sqlite-proxy'
import { useHaexVaultSdk } from '@haex-space/vault-sdk/vue'
import manifest from '../haextension/manifest.json'
import { runMigrationsAsync } from './database/migrate'
import * as schema from './database/schema'

const { client, isSetupComplete, context } = useHaexVaultSdk({ manifest })

let db: SqliteRemoteDatabase<typeof schema>
const notes = ref<(typeof schema.notes.$inferSelect)[]>([])
const title = ref('')

client.onSetup(() => runMigrationsAsync(client))

async function loadNotes() {
  notes.value = await db.select().from(schema.notes).orderBy(desc(schema.notes.updatedAt))
}

async function addNote() {
  if (!title.value) return
  await db.insert(schema.notes).values({
    id: crypto.randomUUID(),
    title: title.value,
    updatedAt: Date.now(),
  })
  title.value = ''
  await loadNotes()
}

async function removeNote(id: string) {
  await db.delete(schema.notes).where(eq(schema.notes.id, id))
  await loadNotes()
}

onMounted(async () => {
  // The extension info (needed by initializeDatabase) arrives with the handshake
  await client.ready()
  db = client.initializeDatabase(schema)
  await client.setupComplete()
  await loadNotes()
})
</script>

<template>
  <p v-if="!isSetupComplete">Loading...</p>
  <main v-else :data-theme="context?.theme">
    <form @submit.prevent="addNote">
      <input v-model="title" placeholder="Title" required />
      <button type="submit">Add</button>
    </form>
    <ul>
      <li v-for="note in notes" :key="note.id">
        {{ note.title }}
        <button @click="removeNote(note.id)">Delete</button>
      </li>
    </ul>
  </main>
</template>
```

```bash
npm run build
npx haex sign dist -k haextension/private.key
```
