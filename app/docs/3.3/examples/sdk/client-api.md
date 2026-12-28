```typescript
const { client, extensionInfo, context, getTableName } = useHaexVaultSdk()

// Identity & context (reactive in the Vue / React / Svelte adapters)
extensionInfo          // { publicKey, name, version, displayName }
context.theme          // 'light' | 'dark' | 'system'
context.locale         // 'de' | 'en' | ...
context.platform       // 'linux' | 'windows' | 'macos' | 'android' | 'ios' | ...

// Table naming
getTableName('users')
client.getDependencyTableName(publicKey, extensionName, 'users')
client.parseTableName(fullTableName)

// Database
await client.query(sql, params)
await client.select(sql, params)
await client.execute(sql, params)            // INSERT, UPDATE, DELETE
await client.database.queryOne(sql, params)
await client.database.transaction([{ sql, params }, ...])
await client.database.insert(table, data)
await client.database.update(table, data, where, whereParams)
await client.database.delete(table, where, whereParams)
await client.database.count(table, where, whereParams)
await client.registerMigrationsAsync(extensionVersion, migrations)

// Drizzle ORM
const db = client.initializeDatabase({ users })
await db.select().from(users)

// Storage (key-value, scoped to the extension and the device)
await client.storage.getItem(key)
await client.storage.setItem(key, value)
await client.storage.removeItem(key)
await client.storage.keys()
await client.storage.clear()

// Filesystem: dialogs
await client.filesystem.saveFileAsync(data, options)
await client.filesystem.saveFilesAsync(files, options)
await client.filesystem.selectFile(options)
await client.filesystem.selectFolder(options)

// Filesystem: direct access (needs the filesystem permission)
await client.filesystem.readFile(path)
await client.filesystem.writeFile(path, data)
await client.filesystem.readDir(path)

// Filesystem: streams for big files (SDK 7.1 or later)
await client.filesystem.openStream(path)
await client.filesystem.closeStream(streamId)

// Filesystem: viewers
await client.filesystem.openFileAsync(data, options)
await client.filesystem.showImageAsync({ dataUrl })

// Web
await client.web.fetchAsync(url, options)
await client.web.fetchJsonAsync(url, options)
await client.web.fetchTextAsync(url, options)
await client.web.fetchBlobAsync(url, options)
await client.web.openAsync(url)
await client.web.socket.open(url, options)   // WebSocket

// Backend: a WebAssembly component in the bundle
await client.backend.call(operation, payload)

// Permissions (the SDK uses 'read' | 'write' here)
await client.permissions.checkDatabaseAsync(resource, 'read' | 'write')
await client.permissions.checkFilesystemAsync(path,    'read' | 'write')
await client.permissions.checkWebAsync(url)

// Events
client.on(eventType, callback)
client.off(eventType, callback)

// Lifecycle
client.onSetup(async () => { /* register migrations etc. */ })
await client.setupComplete()
```
