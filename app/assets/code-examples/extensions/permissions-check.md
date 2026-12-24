```typescript
import { getTableName, isPermissionDeniedError } from '@haex-space/vault-sdk'

// Check without triggering a prompt. The database check uses "read" | "write"
// and the plain table name; client.getDependencyTableName() returns a quoted one for SQL.
const otherTable = getTableName(
  '<publicKey of the other extension>',
  'other-extension',
  'items',
)
const canRead = await client.permissions.checkDatabaseAsync(otherTable, 'read')
const canFetch = await client.permissions.checkWebAsync('https://api.example.com/data')
const canWrite = await client.permissions.checkFilesystemAsync('/srv/exports/backup.json', 'write')

// An operation without a granted permission makes haex-vault ask the user.
// The SDK waits for the answer and repeats the call; a denial rejects it.
try {
  await client.filesystem.writeFile('/srv/exports/backup.json', data)
} catch (error) {
  if (isPermissionDeniedError(error)) {
    showMessage('Saving needs access to /srv/exports.')
  } else {
    throw error
  }
}
```
