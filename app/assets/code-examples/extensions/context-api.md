```typescript
import type { ApplicationContext } from '@haex-space/vault-sdk'

// Current context: { theme, locale, platform, deviceId }
const context = client.context
console.log('Theme:', context?.theme)       // 'light' | 'dark' | 'system'
console.log('Locale:', context?.locale)     // 'en' | 'de' | ...
console.log('Platform:', context?.platform) // 'linux' | 'macos' | 'windows' | 'android' | 'ios' ...

// Runs when the user changes theme or language
client.subscribe(() => {
  if (client.context) applyTheme(client.context.theme)
})

// The same change as an event
client.on('haextension:context:changed', (event) => {
  const { context } = event.data as { context: ApplicationContext }
  applyTheme(context.theme)
})
```
