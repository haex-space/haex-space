<script setup lang="ts">
import { Package, Download, Star, Plus, BookOpen, Store, AlertCircle, Loader2 } from '@lucide/vue'
import { useMarketplaceStore } from '~/stores/marketplace'

const { t } = useI18n()
const store = useMarketplaceStore()

useSeoMeta({
  title: () => `${t('common.developerDashboard')} - haex.space`,
  description: () => t('developer.extensions.description'),
})

const loading = ref(true)
const loadFailed = ref(false)

async function loadExtensions() {
  loading.value = true
  loadFailed.value = false
  try {
    if (store.hasPublisher) await store.fetchMyExtensions()
  } catch {
    loadFailed.value = true
  } finally {
    loading.value = false
  }
}

// The middleware already ensures auth
onMounted(loadExtensions)

// Calculate stats
const totalDownloads = computed(() => {
  return store.extensions.reduce((sum, ext) => sum + ext.totalDownloads, 0)
})

// Weighted by review count: one review on one extension must not count as
// much as a hundred on another. Ratings are stored as hundredths of a star.
const averageRating = computed(() => {
  const reviewCount = store.extensions.reduce((sum, ext) => sum + ext.reviewCount, 0)
  if (reviewCount === 0) return 0
  const ratingSum = store.extensions.reduce((sum, ext) => sum + ext.averageRating * ext.reviewCount, 0)
  return (ratingSum / reviewCount / 100).toFixed(1)
})
</script>

<template>
  <div class="container mx-auto px-4 py-8">
    <!-- Loading state -->
    <div v-if="loading" class="flex items-center justify-center min-h-[50vh]">
      <Loader2 class="h-8 w-8 animate-spin text-primary" />
    </div>

    <div v-else class="space-y-8">
      <!-- Header -->
      <div>
      <h1 class="text-3xl font-bold">{{ t('developer.dashboard.title') }}</h1>
      <p class="text-muted-foreground mt-1">
        {{ t('developer.dashboard.welcome') }}, {{ store.user?.email }}
      </p>
    </div>

    <!-- Publisher Setup CTA (if no publisher profile) -->
    <ShadcnCard v-if="!store.hasPublisher" class="border-primary/50 bg-primary/5">
      <ShadcnCardContent class="pt-6">
        <div class="flex items-start gap-4">
          <div class="p-3 rounded-full bg-primary/10">
            <AlertCircle class="h-6 w-6 text-primary" />
          </div>
          <div class="flex-1">
            <h3 class="font-semibold text-lg">{{ t('developer.dashboard.setupPublisher.title') }}</h3>
            <p class="text-muted-foreground mt-1">
              {{ t('developer.dashboard.setupPublisher.description') }}
            </p>
            <ShadcnButton as-child class="mt-4">
              <NuxtLinkLocale to="/developer/settings">{{ t('developer.dashboard.setupPublisher.cta') }}</NuxtLinkLocale>
            </ShadcnButton>
          </div>
        </div>
      </ShadcnCardContent>
    </ShadcnCard>

    <LoadError v-if="loadFailed" @retry="loadExtensions" />

    <!-- Stats -->
    <div v-if="store.hasPublisher && !loadFailed" class="grid gap-4 md:grid-cols-3">
      <ShadcnCard>
        <ShadcnCardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <ShadcnCardTitle class="text-sm font-medium">{{ t('developer.dashboard.stats.totalExtensions') }}</ShadcnCardTitle>
          <Package class="h-4 w-4 text-muted-foreground" />
        </ShadcnCardHeader>
        <ShadcnCardContent>
          <div class="text-2xl font-bold">{{ store.extensions.length }}</div>
        </ShadcnCardContent>
      </ShadcnCard>
      <ShadcnCard>
        <ShadcnCardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <ShadcnCardTitle class="text-sm font-medium">{{ t('developer.dashboard.stats.totalDownloads') }}</ShadcnCardTitle>
          <Download class="h-4 w-4 text-muted-foreground" />
        </ShadcnCardHeader>
        <ShadcnCardContent>
          <div class="text-2xl font-bold">{{ totalDownloads.toLocaleString() }}</div>
        </ShadcnCardContent>
      </ShadcnCard>
      <ShadcnCard>
        <ShadcnCardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <ShadcnCardTitle class="text-sm font-medium">{{ t('developer.dashboard.stats.averageRating') }}</ShadcnCardTitle>
          <Star class="h-4 w-4 text-muted-foreground" />
        </ShadcnCardHeader>
        <ShadcnCardContent>
          <div class="text-2xl font-bold">{{ averageRating || '-' }}</div>
        </ShadcnCardContent>
      </ShadcnCard>
    </div>

    <!-- Extensions List -->
    <ShadcnCard v-if="store.hasPublisher && !loadFailed">
      <ShadcnCardHeader class="flex flex-row items-center justify-between">
        <div>
          <ShadcnCardTitle>{{ t('developer.dashboard.extensions.title') }}</ShadcnCardTitle>
        </div>
        <ShadcnButton as-child size="sm">
          <NuxtLinkLocale to="/developer/extensions/new">
            <Plus class="h-4 w-4 mr-2" />
            {{ t('developer.dashboard.extensions.create') }}
          </NuxtLinkLocale>
        </ShadcnButton>
      </ShadcnCardHeader>
      <ShadcnCardContent>
        <!-- Empty State -->
        <div v-if="store.extensions.length === 0" class="text-center py-12">
          <Package class="h-12 w-12 mx-auto text-muted-foreground/50" />
          <p class="mt-4 text-muted-foreground">{{ t('developer.dashboard.extensions.empty') }}</p>
          <ShadcnButton as-child variant="outline" class="mt-4">
            <NuxtLinkLocale to="/developer/extensions/new">
              <Plus class="h-4 w-4 mr-2" />
              {{ t('developer.dashboard.extensions.create') }}
            </NuxtLinkLocale>
          </ShadcnButton>
        </div>

        <!-- Extensions Table -->
        <div v-else class="space-y-4">
          <div
            v-for="extension in store.extensions.slice(0, 5)"
            :key="extension.id"
            class="flex items-center justify-between p-4 rounded-lg border"
          >
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                <img
                  v-if="extension.iconUrl"
                  :src="extension.iconUrl"
                  :alt="extension.name"
                  class="w-10 h-10 rounded"
                />
                <Package v-else class="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h4 class="font-medium">{{ extension.name }}</h4>
                <p class="text-sm text-muted-foreground">{{ extension.shortDescription }}</p>
              </div>
            </div>
            <div class="flex items-center gap-6">
              <div class="text-right hidden sm:block">
                <p class="text-sm font-medium">{{ extension.totalDownloads.toLocaleString() }}</p>
                <p class="text-xs text-muted-foreground">{{ t('developer.extensions.table.downloads') }}</p>
              </div>
              <ShadcnButton as-child variant="ghost" size="sm">
                <NuxtLinkLocale :to="`/developer/extensions/${extension.slug}`">{{ t('marketplace.extension.edit') }}</NuxtLinkLocale>
              </ShadcnButton>
            </div>
          </div>

          <!-- View All Link -->
          <div v-if="store.extensions.length > 5" class="text-center pt-4">
            <ShadcnButton as-child variant="link">
              <NuxtLinkLocale to="/developer/extensions">{{ t('developer.dashboard.extensions.viewAll') }}</NuxtLinkLocale>
            </ShadcnButton>
          </div>
        </div>
      </ShadcnCardContent>
    </ShadcnCard>

    <!-- Quick Actions -->
    <div class="grid gap-4 md:grid-cols-3">
      <NuxtLinkLocale v-if="store.hasPublisher" to="/developer/extensions/new" class="group">
        <ShadcnCard class="h-full transition-colors hover:border-primary/50">
          <ShadcnCardContent class="pt-6 flex items-center gap-4">
            <div class="p-3 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Plus class="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 class="font-medium">{{ t('developer.dashboard.quickActions.newExtension') }}</h3>
            </div>
          </ShadcnCardContent>
        </ShadcnCard>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/docs/extensions" class="group">
        <ShadcnCard class="h-full transition-colors hover:border-primary/50">
          <ShadcnCardContent class="pt-6 flex items-center gap-4">
            <div class="p-3 rounded-full bg-muted group-hover:bg-muted/80 transition-colors">
              <BookOpen class="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <h3 class="font-medium">{{ t('developer.dashboard.quickActions.documentation') }}</h3>
            </div>
          </ShadcnCardContent>
        </ShadcnCard>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/marketplace" class="group">
        <ShadcnCard class="h-full transition-colors hover:border-primary/50">
          <ShadcnCardContent class="pt-6 flex items-center gap-4">
            <div class="p-3 rounded-full bg-muted group-hover:bg-muted/80 transition-colors">
              <Store class="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <h3 class="font-medium">{{ t('developer.dashboard.quickActions.marketplace') }}</h3>
            </div>
          </ShadcnCardContent>
        </ShadcnCard>
      </NuxtLinkLocale>
    </div>
    </div>
  </div>
</template>
