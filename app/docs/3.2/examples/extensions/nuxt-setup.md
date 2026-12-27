```typescript
// nuxt.config.ts (the store below needs Pinia: npx nuxi module add pinia)
export default defineNuxtConfig({
  modules: ['@pinia/nuxt', '@haex-space/vault-sdk/nuxt'],
  haexVault: {
    extensionDir: 'haextension'
  }
})
```

```typescript
// app/stores/haexvault.ts
import type { SqliteRemoteDatabase } from 'drizzle-orm/sqlite-proxy'
import * as schema from '../database/schemas'

// Nuxt projects keep migrations in app/database/migrations, the default source of `haex sign`
const migrationFiles = import.meta.glob('../database/migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
})

export const useHaexVaultStore = defineStore('haexvault', () => {
  const nuxtApp = useNuxtApp()
  const orm = shallowRef<SqliteRemoteDatabase<typeof schema> | null>(null)
  const isInitialized = ref(false)

  const initializeAsync = async () => {
    const haexVault = nuxtApp.$haexVault
    const { client } = haexVault

    // Register the setup hook before calling setupComplete()
    client.onSetup(async () => {
      const migrations = Object.entries(migrationFiles).map(([path, sql]) => ({
        name: path.split('/').pop()!.replace('.sql', ''),
        sql: sql as string,
      }))
      await client.registerMigrationsAsync(client.extensionInfo!.version, migrations)
    })

    orm.value = client.initializeDatabase(schema)
    await client.setupComplete()
    isInitialized.value = true
  }

  return { orm, isInitialized, initializeAsync }
})
```

```vue
<!-- app.vue -->
<script setup lang="ts">
const haexVaultStore = useHaexVaultStore()

onMounted(() => haexVaultStore.initializeAsync())
</script>

<template>
  <div v-if="!haexVaultStore.isInitialized">Loading...</div>
  <NuxtPage v-else />
</template>
```
