```vue
<script setup lang="ts">
import { onMounted } from 'vue'
import { useHaexVaultSdk } from '@haex-space/vault-sdk/vue'
import manifest from '../haextension/manifest.json'
import { runMigrationsAsync } from './database/migrate'

const { client, extensionInfo, context, isSetupComplete } = useHaexVaultSdk({ manifest })

// The setup hook runs once; isSetupComplete becomes true after it finished
client.onSetup(() => runMigrationsAsync(client))
onMounted(() => client.setupComplete())
</script>

<template>
  <div v-if="!isSetupComplete">Loading...</div>
  <div v-else>
    <p>{{ extensionInfo?.name }}</p>
    <p>Theme: {{ context?.theme }}</p>
    <p>Platform: {{ context?.platform }}</p>
  </div>
</template>
```
