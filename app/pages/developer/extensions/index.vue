<script setup lang="ts">
import { Package, Plus, Search, Loader2 } from '@lucide/vue'
import { useMarketplaceStore } from '~/stores/marketplace'

const { t } = useI18n()
const store = useMarketplaceStore()

useSeoMeta({
  title: () => `${t('developer.extensions.title')} - haex.space`,
  description: () => t('developer.extensions.description'),
})

// Fetch extensions on mount (middleware already ensures auth)
const loading = ref(true)
const loadFailed = ref(false)

async function loadExtensions() {
  loading.value = true
  loadFailed.value = false
  try {
    await store.fetchMyExtensions()
  } catch {
    loadFailed.value = true
  } finally {
    loading.value = false
  }
}

onMounted(loadExtensions)

// Search
const searchQuery = ref('')

const filteredExtensions = computed(() => {
  if (!searchQuery.value) return store.extensions

  const query = searchQuery.value.toLowerCase()
  return store.extensions.filter(ext =>
    ext.name.toLowerCase().includes(query) ||
    ext.shortDescription.toLowerCase().includes(query)
  )
})

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString()
}
</script>

<template>
  <div class="container mx-auto px-4 py-8">
    <!-- Loading state -->
    <div v-if="loading" class="flex items-center justify-center min-h-[50vh]">
      <Loader2 class="h-8 w-8 animate-spin text-primary" />
    </div>

    <div v-else class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold">{{ t('developer.extensions.title') }}</h1>
          <p class="text-muted-foreground mt-1">
            {{ t('developer.extensions.description') }}
          </p>
        </div>
        <ShadcnButton as-child>
          <NuxtLinkLocale to="/developer/extensions/new">
            <Plus class="h-4 w-4 mr-2" />
            {{ t('developer.extensions.create') }}
          </NuxtLinkLocale>
        </ShadcnButton>
      </div>

      <!-- Search -->
      <div class="relative max-w-md">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <ShadcnInput
          v-model="searchQuery"
          :placeholder="t('developer.extensions.search')"
          class="pl-9"
        />
      </div>

      <LoadError v-if="loadFailed" @retry="loadExtensions" />

      <!-- Extensions List -->
      <ShadcnCard v-else>
        <ShadcnCardContent class="p-0">
          <!-- Empty State -->
          <div v-if="filteredExtensions.length === 0" class="text-center py-12">
            <Package class="h-12 w-12 mx-auto text-muted-foreground/50" />
            <p class="mt-4 text-muted-foreground">{{ t('developer.extensions.empty') }}</p>
            <ShadcnButton as-child variant="outline" class="mt-4">
              <NuxtLinkLocale to="/developer/extensions/new">
                <Plus class="h-4 w-4 mr-2" />
                {{ t('developer.extensions.create') }}
              </NuxtLinkLocale>
            </ShadcnButton>
          </div>

          <!-- Table -->
          <div v-else class="overflow-x-auto">
            <ShadcnTable>
              <ShadcnTableHeader>
                <ShadcnTableRow>
                  <ShadcnTableHead class="px-4">{{ t('developer.extensions.table.name') }}</ShadcnTableHead>
                  <ShadcnTableHead class="px-4 hidden md:table-cell">{{ t('developer.extensions.table.downloads') }}</ShadcnTableHead>
                  <ShadcnTableHead class="px-4 hidden lg:table-cell">{{ t('developer.extensions.table.updated') }}</ShadcnTableHead>
                  <ShadcnTableHead class="px-4 text-right">{{ t('developer.extensions.table.actions') }}</ShadcnTableHead>
                </ShadcnTableRow>
              </ShadcnTableHeader>
              <ShadcnTableBody>
                <ShadcnTableRow v-for="extension in filteredExtensions" :key="extension.id">
                  <ShadcnTableCell class="p-4">
                    <div class="flex items-center gap-3">
                      <div class="w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <img
                          v-if="extension.iconUrl"
                          :src="extension.iconUrl"
                          :alt="extension.name"
                          class="w-8 h-8 rounded"
                        />
                        <Package v-else class="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div class="min-w-0">
                        <p class="font-medium truncate">{{ extension.name }}</p>
                        <p class="text-sm text-muted-foreground truncate">{{ extension.shortDescription }}</p>
                      </div>
                    </div>
                  </ShadcnTableCell>
                  <ShadcnTableCell class="p-4 hidden md:table-cell">
                    {{ extension.totalDownloads.toLocaleString() }}
                  </ShadcnTableCell>
                  <ShadcnTableCell class="p-4 hidden lg:table-cell text-muted-foreground">
                    {{ formatDate(extension.updatedAt) }}
                  </ShadcnTableCell>
                  <ShadcnTableCell class="p-4 text-right">
                    <ShadcnButton as-child variant="ghost" size="sm">
                      <NuxtLinkLocale :to="`/developer/extensions/${extension.slug}`">{{ t('marketplace.extension.edit') }}</NuxtLinkLocale>
                    </ShadcnButton>
                  </ShadcnTableCell>
                </ShadcnTableRow>
              </ShadcnTableBody>
            </ShadcnTable>
          </div>
        </ShadcnCardContent>
      </ShadcnCard>
    </div>
  </div>
</template>
