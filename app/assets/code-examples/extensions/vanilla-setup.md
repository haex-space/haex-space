```typescript
import { createHaexVaultSdk } from '@haex-space/vault-sdk'
import manifest from '../haextension/manifest.json'
import { runMigrationsAsync } from './database/migrate'

const client = createHaexVaultSdk({ manifest })

client.onSetup(() => runMigrationsAsync(client))

// Resolves after the handshake with haex-vault and the setup hook
await client.setupComplete()

console.log('Extension loaded:', client.extensionInfo?.name)
console.log('Theme:', client.context?.theme)

// Called when the context (theme, locale) changes
client.subscribe(() => {
  console.log('Context updated:', client.context)
})
```
