```ts
// composables/useHaexSetup.ts
let setup: Promise<void> | null = null

export function useHaexSetup() {
  // $haexVault is provided by the module
  const { client, state } = useNuxtApp().$haexVault

  // Register the hook once; pages can call this composable as often as they like
  setup ??= (async () => {
    client.onSetup(async () => {
      // register your migrations here, see the Database API
    })
    await client.setupComplete()
  })()

  // state is a shallowRef: { isReady, isSetupComplete, context }
  const theme = computed(() => state.value.context?.theme)

  return { client, state, theme, setup }
}
```
