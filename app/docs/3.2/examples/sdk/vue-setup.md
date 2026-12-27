```ts
// src/haex.ts
import { useHaexVaultSdk } from '@haex-space/vault-sdk/vue'
import manifest from './manifest'

export const haex = useHaexVaultSdk({ manifest, debug: import.meta.env.DEV })

// Only one setup hook can be registered, and it must exist before setupComplete() is called
haex.client.onSetup(async () => {
  // register your migrations here, see the Database API
})
```
