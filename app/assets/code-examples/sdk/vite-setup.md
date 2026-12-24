```ts
// vite.config.ts
import { defineConfig } from 'vite'
import { haexspacePlugin } from '@haex-space/vault-sdk/vite'

export default defineConfig({
  // Your extension is served below its own path, so assets need relative URLs
  base: './',
  // Keep the plugin of your framework, e.g. vue() or react(), next to this one
  plugins: [haexspacePlugin()]
})
```
