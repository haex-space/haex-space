```typescript
import { getTableName, HAEXTENSION_EVENTS } from '@haex-space/vault-sdk'
import type { ContextChangedEvent, SyncTablesUpdatedEvent } from '@haex-space/vault-sdk'

const { client } = useHaexVaultSdk()

// Listen for context changes (theme / locale / platform)
client.on(HAEXTENSION_EVENTS.CONTEXT_CHANGED, (event) => {
  const { theme, locale, platform } = (event as ContextChangedEvent).data.context
  console.log('Context updated:', { theme, locale, platform })
})

// Tables you may read have new data, for example after a sync from another device
client.on(HAEXTENSION_EVENTS.SYNC_TABLES_UPDATED, async (event) => {
  const { tables } = (event as SyncTablesUpdatedEvent).data
  const { publicKey, name } = client.extensionInfo!
  const ownPrefix = getTableName(publicKey, name, '') // '<publicKey>__<name>__'

  if (tables.some((table) => table.startsWith(ownPrefix))) {
    await reloadData()
  }
})

// Stop listening
// client.off(HAEXTENSION_EVENTS.CONTEXT_CHANGED, callback)
```
