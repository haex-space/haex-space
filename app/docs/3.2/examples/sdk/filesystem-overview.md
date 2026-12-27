```typescript
import { useHaexVaultSdk } from '@haex-space/vault-sdk/vue'

const { client } = useHaexVaultSdk()

// Dialogs: the user chooses the file or folder
await client.filesystem.saveFileAsync(data, options)
await client.filesystem.saveFilesAsync(files, options)
const files = await client.filesystem.selectFile(options)
const folder = await client.filesystem.selectFolder(options)

// Direct access by absolute path (needs the filesystem permission)
const bytes = await client.filesystem.readFile(path)
await client.filesystem.writeFile(path, bytes)
const entries = await client.filesystem.readDir(path)

// Viewers
await client.filesystem.openFileAsync(data, { fileName: 'report.pdf' })
await client.filesystem.showImageAsync({ dataUrl })
```
