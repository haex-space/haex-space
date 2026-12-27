```ts
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { haexspacePlugin } from '@haex-space/vault-sdk/vite'

export default defineConfig({
  // Your extension is served below its own path, so assets need relative URLs
  base: './',
  plugins: [vue(), haexspacePlugin()]
})
```
