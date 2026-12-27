```ts
// src/manifest.ts
import type { ExtensionManifest } from '@haex-space/vault-sdk'
import manifest from '../haextension/manifest.json'
import pkg from '../package.json'

// haex init writes neither name nor version into manifest.json; both come from package.json
export default { ...manifest, name: pkg.name, version: pkg.version } as ExtensionManifest
```
