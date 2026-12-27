```tsx
// App.tsx
import { useEffect } from 'react'
import { useHaexVaultSdk } from '@haex-space/vault-sdk/react'
import manifest from './manifest'

// Effects run twice in StrictMode, but a setup hook can only be registered once
let hookRegistered = false

function App() {
  const { client, isSetupComplete } = useHaexVaultSdk({
    manifest,
    debug: import.meta.env.DEV
  })

  useEffect(() => {
    if (!hookRegistered) {
      hookRegistered = true
      client.onSetup(async () => {
        // register your migrations here, see the Database API
      })
    }
    void client.setupComplete()
  }, [client])

  // isSetupComplete stays false until the setup hook has run
  if (!isSetupComplete) {
    return <div>Initializing...</div>
  }

  return <YourApp />
}
```
