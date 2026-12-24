<script setup lang="ts">
import { Loader2 } from '@lucide/vue'
import { useMarketplaceStore } from '~/stores/marketplace'

definePageMeta({
  middleware: 'developer-auth',
})

const store = useMarketplaceStore()
</script>

<template>
  <ClientOnly>
    <div v-if="store.publisherLoadFailed" class="container mx-auto px-4 py-8">
      <LoadError @retry="store.fetchPublisher" />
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
