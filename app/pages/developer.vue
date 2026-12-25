<script setup lang="ts">
import { Loader2 } from '@lucide/vue'
import { useMarketplaceStore } from '~/stores/marketplace'

definePageMeta({
  middleware: 'developer-auth',
})

const store = useMarketplaceStore()
const route = useRoute()
const localePath = useLocalePath()

async function retry() {
  await store.fetchPublisher()
  // The middleware let the user in without knowing whether there is a profile
  if (!store.hasPublisher && !store.publisherLoadFailed && !route.path.includes('/developer/settings')) {
    await navigateTo(localePath('/developer/settings'))
  }
}
</script>

<template>
  <ClientOnly>
    <div v-if="store.publisherLoadFailed" class="container mx-auto px-4 py-8">
      <LoadError @retry="retry" />
    </div>
    <NuxtPage v-else />
    <template #fallback>
      <div class="container mx-auto px-4 py-8">
        <div class="flex items-center justify-center min-h-[50vh]">
          <Loader2 class="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    </template>
  </ClientOnly>
</template>
