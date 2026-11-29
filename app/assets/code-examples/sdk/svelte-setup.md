```svelte
<!-- App.svelte -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { initHaexVaultSdk, isSetupComplete } from '@haex-space/vault-sdk/svelte'
  import manifest from './manifest'

  onMount(() => {
    // Call once at app startup
    const client = initHaexVaultSdk({ manifest, debug: import.meta.env.DEV })

    client.onSetup(async () => {
      // register your migrations here, see the Database API
    })
    void client.setupComplete()
  })
</script>

{#if $isSetupComplete}
  <slot />
{:else}
  <p>Initializing...</p>
{/if}
```
