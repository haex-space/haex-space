<script setup lang="ts">
import { ArrowLeft, Download, Star, Calendar, Pencil, Puzzle, Loader2, Package, Tag, MessageSquare } from '@lucide/vue'
import { MdPreview } from 'md-editor-v3'
import 'md-editor-v3/lib/preview.css'
import { noExternalLibraries } from '~/lib/md-editor-config'
import { useMarketplaceStore, type ExtensionDetail, type ExtensionReview } from '~/stores/marketplace'
import type { PublisherExtension } from '~/types/marketplace'

const { t, locale } = useI18n()
const route = useRoute()
const store = useMarketplaceStore()
const colorMode = useColorMode()

// Editor theme based on color mode
const previewTheme = computed(() => colorMode.value === 'dark' ? 'dark' : 'light')

const extensionSlug = computed(() => route.params.slug as string)

// State - can be either ExtensionDetail (from public API) or PublisherExtension (from owner's list)
const extension = ref<ExtensionDetail | PublisherExtension | null>(null)
const loading = ref(true)
const notFound = ref(false)
const loadFailed = ref(false)

// Check if this is a publisher extension (for owner-specific functionality)
const isPublisherExtension = computed(() => {
  return extension.value && 'publisherId' in extension.value
})

// Check if current user owns this extension
const isOwner = computed(() => {
  if (!store.user || !store.publisher || !extension.value) return false
  if (isPublisherExtension.value) {
    return (extension.value as PublisherExtension).publisherId === store.publisher.id
  }
  // For ExtensionDetail, check via publisher slug
  const ext = extension.value as ExtensionDetail
  return ext.publisher?.slug === store.publisher.slug
})

// Reviews state
const reviews = ref<ExtensionReview[]>([])
const myReview = ref<ExtensionReview | null>(null)
const loadingReviews = ref(false)
const showReviewForm = ref(false)

/** The page of reviews that could not be loaded */
const failedReviewsPage = ref<number | null>(null)
const myReviewFailed = ref(false)
const reviewsPage = ref(1)
const hasMoreReviews = ref(false)

async function loadReviews(page = 1) {
  if (!extension.value) return

  loadingReviews.value = true
  failedReviewsPage.value = null
  try {
    const response = await store.listReviews(extensionSlug.value, { page })
    reviews.value = page === 1 ? response.reviews : [...reviews.value, ...response.reviews]
    reviewsPage.value = page
    hasMoreReviews.value = page < response.pagination.totalPages
  } catch {
    failedReviewsPage.value = page
  } finally {
    loadingReviews.value = false
  }
}

async function loadMyReview() {
  if (!store.user) return

  myReviewFailed.value = false
  try {
    myReview.value = await store.getMyReview(extensionSlug.value)
  } catch {
    myReviewFailed.value = true
  }
}

// A review changes the rating shown for the extension
async function refreshAfterReviewChange() {
  showReviewForm.value = false
  try {
    const [, refreshed] = await Promise.all([
      loadReviews(),
      store.fetchExtension(extensionSlug.value),
    ])
    extension.value = refreshed
  } catch (e) {
    console.error('Failed to refresh extension:', e)
  }
}

function handleReviewSubmitted(review: ExtensionReview) {
  myReview.value = review
  return refreshAfterReviewChange()
}

function handleReviewDeleted() {
  myReview.value = null
  return refreshAfterReviewChange()
}

// Load extension and publisher info
async function load() {
  loading.value = true
  loadFailed.value = false
  try {
    // Initialize store if not yet done
    if (!store.initialized) {
      await store.init()
    }

    // Load publisher info if logged in (for owner check)
    if (store.user && !store.publisher) {
      await store.fetchPublisher()
    }

    // The owner's list also knows extensions that are not public yet
    const ownExtension = store.extensions.find(e => e.slug === extensionSlug.value)
    if (ownExtension) {
      extension.value = ownExtension
    } else if (store.user) {
      // If logged in but extension not in store, try to load user's extensions
      try {
        await store.fetchMyExtensions()
        const found = store.extensions.find(e => e.slug === extensionSlug.value)
        if (found) {
          extension.value = found
        }
      } catch {
        // Ignore
      }
    }

    // If still not found, fetch from public API
    if (!extension.value) {
      const ext = await store.fetchExtension(extensionSlug.value)
      extension.value = ext
    }

    // Load reviews after extension is loaded
    await Promise.all([loadReviews(), loadMyReview()])
  } catch (error) {
    if (isNotFoundError(error)) notFound.value = true
    else loadFailed.value = true
  } finally {
    loading.value = false
  }
}

onMounted(load)

// The owner previews an unsaved description from the edit page
const description = computed(() => {
  if (!extension.value) return ''
  const draft = isOwner.value ? store.descriptionDrafts[extension.value.slug] : undefined
  return draft ?? (extension.value.description || extension.value.shortDescription)
})

useSeoMeta({
  title: () => extension.value ? `${extension.value.name} - haex.space Marketplace` : 'Marketplace - haex.space',
  description: () => extension.value?.shortDescription || '',
})
</script>

<template>
  <div class="container mx-auto px-4 py-8">
    <!-- Loading state -->
    <div v-if="loading" class="flex items-center justify-center min-h-[50vh]">
      <Loader2 class="h-8 w-8 animate-spin text-primary" />
    </div>

    <LoadError v-else-if="loadFailed" @retry="load" />

    <!-- Not found -->
    <div v-else-if="notFound" class="text-center py-12">
      <Package class="h-12 w-12 mx-auto text-muted-foreground/50" />
      <p class="mt-4 text-muted-foreground">{{ t('marketplace.extension.notFound') }}</p>
      <ShadcnButton as-child variant="outline" class="mt-4">
        <NuxtLinkLocale to="/marketplace">{{ t('marketplace.extension.backToMarketplace') }}</NuxtLinkLocale>
      </ShadcnButton>
    </div>

    <!-- Extension details -->
    <div v-else-if="extension">
      <!-- Breadcrumbs -->
      <div class="mb-6">
        <NuxtLinkLocale to="/marketplace" class="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft class="h-4 w-4" />
          {{ t('marketplace.title') }}
        </NuxtLinkLocale>
      </div>

      <!-- Header -->
      <div class="flex items-start justify-between gap-4 mb-8">
        <div class="flex items-start gap-4">
          <div class="w-16 h-16 rounded-lg bg-muted flex items-center justify-center shrink-0">
            <img
              v-if="extension.iconUrl"
              :src="extension.iconUrl"
              :alt="extension.name"
              class="w-14 h-14 rounded object-contain"
            />
            <Puzzle v-else class="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <h1 class="text-3xl md:text-4xl font-bold">{{ extension.name }}</h1>
            <p class="text-muted-foreground mt-1">{{ extension.shortDescription }}</p>
            <div class="flex items-center gap-4 mt-3 text-muted-foreground">
              <StarRating
                v-if="extension.averageRating && extension.averageRating > 0"
                :rating="extension.averageRating"
                :count="extension.reviewCount"
                href="#reviews"
              />
              <div class="flex items-center gap-1 text-sm">
                <Download class="w-4 h-4" />
                {{ extension.totalDownloads.toLocaleString() }}
              </div>
            </div>
          </div>
        </div>
        <ShadcnButton v-if="isOwner" as-child variant="outline" size="sm">
          <NuxtLinkLocale :to="`/developer/extensions/${extension.slug}`">
            <Pencil class="h-4 w-4 mr-2" />
            {{ t('marketplace.extension.edit') }}
          </NuxtLinkLocale>
        </ShadcnButton>
      </div>

      <div class="grid lg:grid-cols-3 gap-8">
        <!-- Main Content -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Description -->
          <ShadcnCard>
            <ShadcnCardHeader>
              <ShadcnCardTitle>{{ t('marketplace.extension.description') }}</ShadcnCardTitle>
            </ShadcnCardHeader>
            <ShadcnCardContent>
              <ClientOnly>
                <MdPreview
                  :model-value="description"
                  :theme="previewTheme"
                  preview-theme="default"
                  :language="locale === 'de' ? 'de-DE' : 'en-US'"
                  v-bind="noExternalLibraries"
                  class="markdown-preview"
                />
              </ClientOnly>
            </ShadcnCardContent>
          </ShadcnCard>

          <!-- Reviews Section -->
          <ShadcnCard id="reviews">
            <ShadcnCardHeader>
              <div class="flex items-center justify-between">
                <ShadcnCardTitle class="flex items-center gap-2">
                  <MessageSquare class="h-5 w-5" />
                  {{ t('marketplace.reviews.title') }}
                  <span v-if="extension.reviewCount > 0" class="text-muted-foreground font-normal text-base">
                    ({{ extension.reviewCount }})
                  </span>
                </ShadcnCardTitle>
                <!-- Write review button (only for logged-in users who haven't reviewed yet and don't own the extension) -->
                <ShadcnButton
                  v-if="store.user && !myReview && !isOwner && !myReviewFailed"
                  size="sm"
                  @click="showReviewForm = !showReviewForm"
                >
                  {{ t('marketplace.reviews.writeReview') }}
                </ShadcnButton>
              </div>
            </ShadcnCardHeader>
            <ShadcnCardContent class="space-y-6">
              <!-- Login prompt for non-logged-in users -->
              <div v-if="!store.user" class="text-center py-4 text-muted-foreground">
                <p>{{ t('marketplace.reviews.loginToReview') }}</p>
                <NuxtLinkLocale to="/auth/login" class="text-primary hover:underline">
                  {{ t('marketplace.reviews.loginLink') }}
                </NuxtLinkLocale>
              </div>

              <!-- Owner notice -->
              <p v-else-if="isOwner" class="text-sm text-muted-foreground">
                {{ t('marketplace.reviews.ownerNotice') }}
              </p>

              <!-- Review form (for new review) -->
              <div v-else-if="showReviewForm && !myReview" class="border-b border-border pb-6">
                <h4 class="font-medium mb-4">{{ t('marketplace.reviews.writeReview') }}</h4>
                <MarketplaceReviewForm
                  :extension-slug="extensionSlug"
                  @submitted="handleReviewSubmitted"
                  @deleted="handleReviewDeleted"
                />
              </div>

              <LoadError v-if="myReviewFailed" @retry="loadMyReview" />

              <!-- User's existing review (editable) -->
              <div v-if="myReview" class="border-b border-border pb-6">
                <h4 class="font-medium mb-4">{{ t('marketplace.reviews.yourReview') }}</h4>
                <MarketplaceReviewForm
                  :extension-slug="extensionSlug"
                  :existing-review="myReview"
                  @submitted="handleReviewSubmitted"
                  @deleted="handleReviewDeleted"
                />
              </div>

              <!-- Loading state -->
              <div v-if="loadingReviews && reviews.length === 0" class="flex justify-center py-4">
                <Loader2 class="h-6 w-6 animate-spin text-muted-foreground" />
              </div>

              <LoadError v-else-if="failedReviewsPage && reviews.length === 0" @retry="loadReviews()" />

              <!-- Reviews list -->
              <div v-else-if="reviews.length > 0" class="space-y-4">
                <MarketplaceReviewList :reviews="reviews.filter(r => r.id !== myReview?.id)" />
                <LoadError v-if="failedReviewsPage" @retry="loadReviews(failedReviewsPage)" />
                <div v-else-if="hasMoreReviews" class="text-center">
                  <ShadcnButton variant="outline" size="sm" :disabled="loadingReviews" @click="loadReviews(reviewsPage + 1)">
                    <Loader2 v-if="loadingReviews" class="h-4 w-4 mr-2 animate-spin" />
                    {{ t('common.loadMore') }}
                  </ShadcnButton>
                </div>
              </div>

              <!-- No reviews yet -->
              <p v-else-if="!myReview" class="text-center py-4 text-muted-foreground">
                {{ t('marketplace.reviews.noReviews') }}
              </p>
            </ShadcnCardContent>
          </ShadcnCard>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Info Card -->
          <ShadcnCard>
            <ShadcnCardHeader>
              <ShadcnCardTitle class="text-base">{{ t('marketplace.extension.info') }}</ShadcnCardTitle>
            </ShadcnCardHeader>
            <ShadcnCardContent class="space-y-3 text-sm">
              <div class="flex items-center justify-between">
                <span class="text-muted-foreground flex items-center gap-2">
                  <Star class="w-4 h-4" />
                  {{ t('marketplace.extension.rating') }}
                </span>
                <StarRating
                  v-if="extension.averageRating && extension.averageRating > 0"
                  :rating="extension.averageRating"
                  :count="extension.reviewCount"
                  href="#reviews"
                />
                <span v-else>-</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-muted-foreground flex items-center gap-2">
                  <Calendar class="w-4 h-4" />
                  {{ t('marketplace.extension.updated') }}
                </span>
                <span>{{ new Date(extension.updatedAt).toLocaleDateString() }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-muted-foreground flex items-center gap-2">
                  <Download class="w-4 h-4" />
                  {{ t('marketplace.extension.downloads') }}
                </span>
                <span>{{ extension.totalDownloads.toLocaleString() }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-muted-foreground flex items-center gap-2">
                  <Tag class="w-4 h-4" />
                  {{ t('marketplace.extension.version') }}
                </span>
                <span class="font-mono">{{ 'latestVersion' in extension && extension.latestVersion ? (typeof extension.latestVersion === 'string' ? extension.latestVersion : extension.latestVersion.version) : '-' }}</span>
              </div>
            </ShadcnCardContent>
          </ShadcnCard>

          <!-- Tags -->
          <ShadcnCard v-if="extension.tags && extension.tags.length > 0">
            <ShadcnCardHeader>
              <ShadcnCardTitle class="text-base">{{ t('marketplace.extension.tags') }}</ShadcnCardTitle>
            </ShadcnCardHeader>
            <ShadcnCardContent>
              <div class="flex flex-wrap gap-2">
                <NuxtLinkLocale
                  v-for="tag in extension.tags"
                  :key="tag"
                  :to="{ path: '/marketplace', query: { tag } }"
                >
                  <ShadcnBadge variant="secondary" class="cursor-pointer hover:bg-muted/80">
                    {{ tag }}
                  </ShadcnBadge>
                </NuxtLinkLocale>
              </div>
            </ShadcnCardContent>
          </ShadcnCard>
        </div>
      </div>
    </div>
  </div>
</template>
