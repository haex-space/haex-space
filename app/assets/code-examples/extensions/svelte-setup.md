```svelte
<script lang="ts">
  import { onMount } from 'svelte'
  import { initHaexVaultSdk, isSetupComplete, context } from '@haex-space/vault-sdk/svelte'
  import manifest from '../haextension/manifest.json'
  import { runMigrationsAsync } from './database/migrate'

  onMount(async () => {
    const client = initHaexVaultSdk({ manifest })
    client.onSetup(() => runMigrationsAsync(client))
    await client.setupComplete()
  })
</script>

{#if $isSetupComplete}
  <div>
    <p>Theme: {$context?.theme}</p>
    <p>Platform: {$context?.platform}</p>
  </div>
{:else}
  <p>Loading...</p>
{/if}
```
