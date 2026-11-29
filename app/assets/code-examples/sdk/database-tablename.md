```typescript
// getTableName(name: string): string
// Get the full prefixed table name: "<publicKey>__<extensionName>__<name>"

const tableName = client.getTableName('users')
// The result is wrapped in double quotes and can be used in SQL as is

// Use in queries
const users = await client.query(`SELECT * FROM ${tableName}`)

// Without a client, for example in a Drizzle schema:
// getTableName(publicKey: string, extensionName: string, tableName: string): string
import { getTableName } from '@haex-space/vault-sdk'

const name = getTableName(manifest.publicKey, pkg.name, 'users') // no quotes
```
