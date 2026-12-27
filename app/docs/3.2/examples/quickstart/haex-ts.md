```ts
// src/haex.ts
import { useHaexVaultSdk } from '@haex-space/vault-sdk/vue'
import manifest from './manifest'

export const haex = useHaexVaultSdk({ manifest, debug: import.meta.env.DEV })

// Only one setup hook can be registered, and it must exist before setupComplete() is called.
// This is where migrations run; here it only seeds a default value.
haex.client.onSetup(async () => {
  if ((await haex.client.storage.getItem('my-note')) === null) {
    await haex.client.storage.setItem('my-note', 'Hello from my extension!')
  }
})
```
