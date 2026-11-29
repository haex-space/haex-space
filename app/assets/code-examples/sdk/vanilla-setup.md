```typescript
import { createHaexVaultSdk } from '@haex-space/vault-sdk'
import manifest from './manifest'

const client = createHaexVaultSdk({ manifest })

// Register the setup hook before calling setupComplete()
client.onSetup(async () => {
  // register your migrations here, see the Database API
})

// Wait for the SDK and the setup hook to finish
await client.setupComplete()

// Subscribe to context changes
client.subscribe(() => {
  const ctx = client.context
  if (ctx) {
    console.log('Theme:', ctx.theme)       // 'light' | 'dark' | 'system'
    console.log('Locale:', ctx.locale)     // 'en', 'de', etc.
    console.log('Platform:', ctx.platform) // 'linux', 'windows', 'macos', etc.
  }
})
```
