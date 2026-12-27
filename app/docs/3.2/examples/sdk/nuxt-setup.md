```ts
// nuxt.config.ts
export default defineNuxtConfig({
  ssr: false,
  modules: ['@haex-space/vault-sdk/nuxt'],
  router: { options: { hashMode: true } }
})
```
