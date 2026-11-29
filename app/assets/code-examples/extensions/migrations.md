```json
// haextension/manifest.json
{ "migrationsDir": "database/migrations" }

// haextension.config.json: where `haex sign` finds the files (default: app/<migrationsDir>)
{ "build": { "migrationsSourceDir": "src/database/migrations" } }
```

```typescript
// src/database/migrate.ts
import type { HaexVaultSdk } from '@haex-space/vault-sdk'

const files = import.meta.glob('./migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

// Registers exactly the files that `haex sign` puts into the bundle.
export async function runMigrationsAsync(client: HaexVaultSdk) {
  const migrations = Object.entries(files).map(([path, sql]) => ({
    name: path.split('/').pop()!.replace(/\.sql$/, ''),
    sql,
  }))

  await client.registerMigrationsAsync(client.extensionInfo!.version, migrations)
}
```
