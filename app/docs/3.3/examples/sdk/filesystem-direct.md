```typescript
import { HAEXTENSION_EVENTS } from '@haex-space/vault-sdk'
import type { FileChangeEvent } from '@haex-space/vault-sdk'

// Well-known folders of the system, resolved by haex-vault
const paths = await client.filesystem.knownPaths() // { home?, documents?, downloads?, ... }
const notes = `${paths.documents}/notes`

await client.filesystem.mkdir(notes)
await client.filesystem.writeFile(`${notes}/todo.txt`, new TextEncoder().encode('Buy milk'))

if (await client.filesystem.exists(`${notes}/todo.txt`)) {
  const info = await client.filesystem.stat(`${notes}/todo.txt`)
  console.log(info.size, info.isFile, info.modified)
}

await client.filesystem.rename(`${notes}/todo.txt`, `${notes}/done.txt`)
await client.filesystem.copy(`${notes}/done.txt`, `${notes}/backup.txt`)

// Watch a folder (not available on Android and iOS)
await client.filesystem.watch('notes-watch', notes)
client.on(HAEXTENSION_EVENTS.FILE_CHANGED, (event) => {
  const { ruleId, changeType, path } = event as FileChangeEvent
  console.log(ruleId, changeType, path)
})
await client.filesystem.unwatch('notes-watch')

await client.filesystem.remove(notes, true) // true removes folders recursively
```
