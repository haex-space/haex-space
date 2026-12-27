```tsx
import { useEffect } from 'react'
import { useHaexVaultSdk } from '@haex-space/vault-sdk/react'
import manifest from '../haextension/manifest.json'
import { runMigrationsAsync } from './database/migrate'

// onSetup() accepts one hook; the guard keeps StrictMode's second effect run from adding another
let setupStarted = false

function App() {
  const { client, extensionInfo, context, isSetupComplete } = useHaexVaultSdk({ manifest })

  useEffect(() => {
    if (setupStarted) return
    setupStarted = true
    client.onSetup(() => runMigrationsAsync(client))
    void client.setupComplete()
  }, [client])

  if (!isSetupComplete) {
    return <div>Loading...</div>
  }

  return (
    <div>
      <p>{extensionInfo?.name}</p>
      <p>Theme: {context?.theme}</p>
      <p>Platform: {context?.platform}</p>
    </div>
  )
}

export default App
```
