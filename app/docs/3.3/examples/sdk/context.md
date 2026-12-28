```typescript
// In the Vue / React / Svelte adapters `context` is reactive.
// In the plain JS client it's a getter (`client.context`).

const { context } = useHaexVaultSdk()

// Vue: context is a Ref<ApplicationContext | null>
const ctx = context.value

ctx?.theme    // 'light' | 'dark' | 'system'
ctx?.locale   // 'de' | 'en' | ...
ctx?.platform // 'linux' | 'windows' | 'macos' | 'android' | 'ios' | ...
ctx?.deviceId // unique identifier of this device
ctx?.tokens   // colours of haex-vault, e.g. { '--primary': 'oklch(...)' }, may be absent

// React to context changes (Vue)
watch(() => context.value?.theme, (theme) => {
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
})

// In plain JS:
//   const client = createHaexVaultSdk({ manifest })
//   await client.ready()
//   console.log(client.context?.theme)
//   client.subscribe(() => console.log(client.context))
```
