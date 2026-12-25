<script setup lang="ts">
import { toast } from 'vue-sonner'
import { ArrowLeft, Loader2, AlertCircle, Package, ExternalLink, FileArchive, Save, History } from '@lucide/vue'
import { MdEditor } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'
import { noExternalLibraries } from '~/lib/md-editor-config'
import { useMarketplaceStore } from '~/stores/marketplace'
import type { PublisherExtension } from '~/types/marketplace'
import { useExtensionUpload } from '~/composables/useExtensionUpload'

const { t, locale } = useI18n()
const route = useRoute()
const store = useMarketplaceStore()
const colorMode = useColorMode()

const extensionSlug = computed(() => route.params.slug as string)

useSeoMeta({
  title: () => `${t('developer.extensions.edit.title')} - haex.space`,
  description: () => t('developer.extensions.description'),
})

// Extension data
const extension = ref<PublisherExtension | null>(null)
const loading = ref(true)
const notFound = ref(false)
const loadFailed = ref(false)

// Form state (only editable fields - name/shortDescription come from manifest)
const form = reactive({
  marketplaceDescription: '', // Markdown description for marketplace
  tags: '',
})

// UI state
const saving = ref(false)

// Version upload using composable with validation
const {
  file: versionFile,
  manifest: versionManifest,
  iconUrl: versionIconUrl,
  parseError: versionParseError,
  processFile: processVersionFile,
  clear: clearVersionFile,
  getIconFile: getVersionIconFile,
} = useExtensionUpload({
  expectedPublicKey: computed(() => extension.value?.publicKey),
  currentVersion: computed(() => extension.value?.latestVersion),
})

// Version upload error state
const versionUploadError = ref('')

// Clear version upload error when a new file is selected
watch(versionFile, () => {
  versionUploadError.value = ''
})

// Editor theme based on color mode
const editorTheme = computed(() => colorMode.value === 'dark' ? 'dark' : 'light')

// Editor language
const editorLanguage = computed(() => locale.value === 'de' ? 'de-DE' : 'en-US')

// Track original values to detect changes
const originalDescription = ref('')
const originalTags = ref('')

// Check if there are unsaved changes
const hasUnsavedChanges = computed(() => {
  const descriptionChanged = form.marketplaceDescription !== originalDescription.value
  const tagsChanged = form.tags !== originalTags.value
  const hasNewVersion = !!versionFile.value
  return descriptionChanged || tagsChanged || hasNewVersion
})

// Keep the unsaved description as a draft so the marketplace preview can show
// it. The draft lives beside the extension, not in it: the extension stays the
// saved state that `hasUnsavedChanges` compares against.
watch(() => form.marketplaceDescription, (newDescription) => {
  if (!extension.value) return
  if (newDescription === originalDescription.value) {
    delete store.descriptionDrafts[extension.value.slug]
  } else {
    store.descriptionDrafts[extension.value.slug] = newDescription
  }
})

// Load extension data
async function load() {
  loading.value = true
  loadFailed.value = false
  try {
    let found = store.extensions.find(e => e.slug === extensionSlug.value)

    // Only fetch from server if not in store
    if (!found) {
      await store.fetchMyExtensions()
      found = store.extensions.find(e => e.slug === extensionSlug.value)
    }

    if (found) {
      extension.value = found
      originalDescription.value = found.description || ''
      originalTags.value = found.tags?.join(', ') || ''
      // An unsaved draft from before a visit to the preview takes precedence
      form.marketplaceDescription = store.descriptionDrafts[found.slug] ?? originalDescription.value
      form.tags = originalTags.value
    } else {
      notFound.value = true
    }
  } catch {
    loadFailed.value = true
  } finally {
    loading.value = false
  }
}

onMounted(load)

// Handle save (including version upload if a new version is selected)
async function handleSave() {
  if (!extension.value) return

  saving.value = true
  versionUploadError.value = ''

  // The form stays editable while saving: only what is sent counts as saved
  const { marketplaceDescription: savedDescription, tags: savedTags } = form

  try {
    // Upload new version if one is selected
    if (versionFile.value && versionManifest.value) {
      // Upload the bundle
      await store.uploadExtensionBundle(
        extension.value.slug,
        versionFile.value,
        versionManifest.value.version,
        versionManifest.value
      )

      // Upload icon if available
      const iconFile = await getVersionIconFile()
      if (iconFile) {
        try {
          await store.uploadExtensionIcon(extension.value.slug, iconFile)
        } catch (iconErr) {
          toast.error(t('developer.extensions.edit.iconUploadFailed'), { description: errorMessage(iconErr) })
        }
      }

      // Update local extension data with new version info
      extension.value.latestVersion = versionManifest.value.version
      extension.value.shortDescription = versionManifest.value.description || extension.value.shortDescription
      clearVersionFile()
    }

    // Update marketplace description and tags
    const tags = savedTags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)

    await store.updateExtension(extension.value.slug, {
      description: savedDescription,
      tags,
    })

    // Refresh extension data
    await store.fetchMyExtensions()
    const updated = store.extensions.find(e => e.slug === extension.value!.slug)
    if (updated) {
      extension.value = updated
      originalDescription.value = savedDescription
      originalTags.value = savedTags
      if (form.marketplaceDescription === savedDescription) delete store.descriptionDrafts[updated.slug]
    }

    toast.success(t('developer.extensions.edit.saved'))
  } catch (err: unknown) {
    if (errorMessage(err)?.includes('Version already exists')) {
      versionUploadError.value = t('developer.extensions.new.upload.versionExists')
    } else {
      toast.error(t('developer.extensions.edit.error'), { description: errorMessage(err) })
    }
  } finally {
    saving.value = false
  }
}

// Handle image upload for md-editor-v3
async function handleEditorUploadImg(files: File[], callback: (urls: string[]) => void) {
  if (!extension.value) return

  const urls: string[] = []
  for (const file of files) {
    if (!file.type.startsWith('image/')) continue
    try {
      const result = await store.uploadMarketplaceImage(extension.value.slug, file)
      urls.push(result.url)
    } catch (err) {
      toast.error(t('developer.extensions.edit.imageUploadFailed'), { description: errorMessage(err) })
    }
  }
  callback(urls)
}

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
      <p class="mt-4 text-muted-foreground">{{ t('developer.extensions.versions.notFound') }}</p>
      <ShadcnButton as-child variant="outline" class="mt-4">
        <NuxtLinkLocale to="/developer/extensions">{{ t('developer.extensions.versions.backToList') }}</NuxtLinkLocale>
      </ShadcnButton>
    </div>

    <!-- Edit form -->
    <div v-else-if="extension" class="space-y-6">
      <!-- Back Link -->
      <NuxtLinkLocale to="/developer/extensions" class="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft class="h-4 w-4" />
        {{ t('developer.extensions.title') }}
      </NuxtLinkLocale>

      <!-- Header -->
      <div class="flex items-start justify-between gap-4">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-lg bg-muted flex items-center justify-center relative">
            <img
              v-if="versionIconUrl || extension.iconUrl"
              :src="versionIconUrl || extension.iconUrl"
              :alt="extension.name"
              class="w-14 h-14 rounded"
            />
            <Package v-else class="h-8 w-8 text-muted-foreground" />
            <!-- Indicator for pending icon update -->
            <div v-if="versionIconUrl" class="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
              <span class="text-xs leading-none text-primary-foreground font-bold">!</span>
            </div>
          </div>
          <div>
            <h1 class="text-3xl font-bold">{{ extension.name }}</h1>
            <div class="flex items-center gap-2 mt-1">
              <ShadcnBadge v-if="hasUnsavedChanges" variant="secondary">
                {{ t('developer.extensions.edit.unsavedChanges') }}
              </ShadcnBadge>
              <span class="text-sm text-muted-foreground">{{ extension.slug }}</span>
            </div>
          </div>
        </div>
        <div class="flex gap-2">
          <ShadcnButton as-child variant="outline" size="sm">
            <NuxtLinkLocale :to="`/marketplace/${extension.slug}`">
              <ExternalLink class="h-4 w-4 mr-2" />
              {{ t('developer.extensions.edit.preview') }}
            </NuxtLinkLocale>
          </ShadcnButton>
          <ShadcnButton size="sm" :disabled="saving || !hasUnsavedChanges" @click="handleSave">
            <Loader2 v-if="saving" class="h-4 w-4 mr-2 animate-spin" />
            <Save v-else class="h-4 w-4 mr-2" />
            {{ saving ? t('developer.extensions.edit.saving') : t('developer.extensions.edit.save') }}
          </ShadcnButton>
        </div>
      </div>

      <div class="grid gap-6 lg:grid-cols-3">
        <!-- Main Form -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Extension Info (read-only from manifest) -->
          <ShadcnCard>
            <ShadcnCardHeader>
              <ShadcnCardTitle>{{ t('developer.extensions.edit.extensionInfo') }}</ShadcnCardTitle>
              <ShadcnCardDescription>{{ t('developer.extensions.edit.extensionInfoDescription') }}</ShadcnCardDescription>
            </ShadcnCardHeader>
            <ShadcnCardContent class="space-y-4">
              <div class="grid gap-3 text-sm">
                <div class="flex justify-between py-2 border-b">
                  <span class="text-muted-foreground">{{ t('developer.extensions.new.name') }}</span>
                  <span class="font-medium">{{ extension.name }}</span>
                </div>
                <div v-if="extension.author" class="flex justify-between py-2 border-b">
                  <span class="text-muted-foreground">{{ t('developer.extensions.new.upload.author') }}</span>
                  <span>{{ extension.author }}</span>
                </div>
                <div class="py-2 border-b">
                  <span class="text-muted-foreground block mb-1">{{ t('developer.extensions.edit.shortDescription') }}</span>
                  <span>{{ extension.shortDescription }}</span>
                </div>
                <div class="flex justify-between py-2 border-b">
                  <span class="text-muted-foreground">{{ t('developer.extensions.edit.latestVersion') }}</span>
                  <span class="font-mono">{{ extension.latestVersion || '-' }}</span>
                </div>
                <div class="py-2">
                  <span class="text-muted-foreground block mb-1">{{ t('developer.extensions.new.publicKey') }}</span>
                  <span class="font-mono text-xs break-all">{{ extension.publicKey }}</span>
                </div>
              </div>
            </ShadcnCardContent>
          </ShadcnCard>

          <!-- Marketplace Description (editable) -->
          <ShadcnCard>
            <ShadcnCardHeader>
              <ShadcnCardTitle>{{ t('developer.extensions.edit.marketplaceDescription') }}</ShadcnCardTitle>
              <ShadcnCardDescription>{{ t('developer.extensions.edit.marketplaceDescriptionHint') }}</ShadcnCardDescription>
            </ShadcnCardHeader>
            <ShadcnCardContent>
              <form @submit.prevent="handleSave" class="space-y-6">
                <!-- Markdown Description with Image Upload -->
                <div class="space-y-2">
                  <ShadcnLabel>{{ t('developer.extensions.edit.description') }}</ShadcnLabel>
                  <ClientOnly>
                    <MdEditor
                      v-model="form.marketplaceDescription"
                      :theme="editorTheme"
                      :language="editorLanguage"
                      :placeholder="t('developer.extensions.edit.descriptionPlaceholder')"
                      :preview="false"
                      v-bind="noExternalLibraries"
                      no-prettier
                      :toolbars="['bold', 'italic', 'strikeThrough', '-', 'title', 'quote', 'unorderedList', 'orderedList', '-', 'link', 'image', 'table', 'code', 'codeRow', '-', 'revoke', 'next', '=', 'preview', 'pageFullscreen']"
                      @on-upload-img="handleEditorUploadImg"
                      style="height: 400px;"
                    />
                  </ClientOnly>
                  <p class="text-xs text-muted-foreground">
                    {{ t('developer.extensions.edit.markdownSupported') }}
                  </p>
                </div>

                <!-- Tags -->
                <div class="space-y-2">
                  <ShadcnLabel for="tags">{{ t('developer.extensions.new.tags') }}</ShadcnLabel>
                  <ShadcnInput
                    id="tags"
                    v-model="form.tags"
                    placeholder="productivity, notes, sync"
                  />
                  <p class="text-xs text-muted-foreground">
                    {{ t('developer.extensions.edit.tagsHint') }}
                  </p>
                </div>
              </form>
            </ShadcnCardContent>
          </ShadcnCard>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Version Upload -->
          <ShadcnCard>
            <ShadcnCardHeader>
              <ShadcnCardTitle class="text-base">{{ t('developer.extensions.version.upload') }}</ShadcnCardTitle>
              <ShadcnCardDescription>{{ t('developer.extensions.version.uploadDescription') }}</ShadcnCardDescription>
            </ShadcnCardHeader>
            <ShadcnCardContent>
              <!-- Dropzone (when no file selected) -->
              <div v-if="!versionManifest" class="space-y-3">
                <DeveloperBundleDropzone compact :invalid="!!versionParseError" @select="processVersionFile" />

                <!-- Parse Error -->
                <div v-if="versionParseError" class="flex items-center gap-2 text-sm text-destructive">
                  <AlertCircle class="h-4 w-4 shrink-0" />
                  <span>{{ versionParseError }}</span>
                </div>
              </div>

              <!-- Selected file info (preview only - upload happens on save) -->
              <div v-else class="space-y-3">
                <div class="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <img v-if="versionIconUrl" :src="versionIconUrl" alt="" class="h-8 w-8 rounded object-contain" />
                  <FileArchive v-else class="h-8 w-8 text-primary shrink-0" />
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium truncate">{{ versionFile?.name }}</p>
                    <p class="text-xs text-muted-foreground">
                      v{{ versionManifest.version }}
                    </p>
                  </div>
                  <ShadcnButton variant="ghost" size="sm" @click="clearVersionFile">
                    {{ t('common.remove') }}
                  </ShadcnButton>
                </div>

                <!-- Version changes preview -->
                <div class="text-sm space-y-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
                  <p class="font-medium text-primary">{{ t('developer.extensions.version.changes') }}</p>
                  <div class="space-y-1 text-muted-foreground">
                    <p>{{ t('developer.extensions.edit.latestVersion') }}: <span class="font-mono">{{ extension?.latestVersion || '-' }}</span> → <span class="font-mono text-foreground">{{ versionManifest.version }}</span></p>
                    <p v-if="versionManifest.description !== extension?.shortDescription">
                      {{ t('developer.extensions.edit.shortDescription') }}: <span class="text-foreground">{{ versionManifest.description }}</span>
                    </p>
                    <p v-if="versionIconUrl">
                      {{ t('developer.extensions.edit.icon') }}: <span class="text-foreground">{{ t('developer.extensions.version.iconUpdated') }}</span>
                    </p>
                  </div>
                </div>

                <!-- Upload Error -->
                <div v-if="versionUploadError" class="flex items-center gap-2 text-sm text-destructive">
                  <AlertCircle class="h-4 w-4 shrink-0" />
                  <span>{{ versionUploadError }}</span>
                </div>

                <!-- Info hint -->
                <p class="text-xs text-muted-foreground">
                  {{ t('developer.extensions.version.uploadOnSave') }}
                </p>
              </div>
            </ShadcnCardContent>
          </ShadcnCard>

          <!-- Version History Link -->
          <ShadcnCard>
            <ShadcnCardHeader>
              <ShadcnCardTitle class="text-base">{{ t('developer.extensions.versions.title') }}</ShadcnCardTitle>
            </ShadcnCardHeader>
            <ShadcnCardContent>
              <ShadcnButton as-child variant="outline" class="w-full">
                <NuxtLinkLocale :to="`/developer/extensions/${extension.slug}/versions`">
                  <History class="h-4 w-4 mr-2" />
                  {{ t('developer.extensions.edit.versions') }}
                </NuxtLinkLocale>
              </ShadcnButton>
            </ShadcnCardContent>
          </ShadcnCard>

          <!-- Stats -->
          <ShadcnCard>
            <ShadcnCardHeader>
              <ShadcnCardTitle class="text-base">{{ t('developer.extensions.edit.statistics') }}</ShadcnCardTitle>
            </ShadcnCardHeader>
            <ShadcnCardContent class="space-y-3">
              <div class="flex justify-between">
                <span class="text-muted-foreground">{{ t('developer.extensions.edit.downloads') }}</span>
                <span class="font-medium">{{ extension.totalDownloads.toLocaleString() }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-muted-foreground">{{ t('developer.extensions.edit.rating') }}</span>
                <StarRating
                  v-if="extension.averageRating > 0"
                  :rating="extension.averageRating"
                  :count="extension.reviewCount"
                />
                <span v-else class="font-medium">-</span>
              </div>
            </ShadcnCardContent>
          </ShadcnCard>

          <DeveloperDeleteExtensionCard :extension="extension" />
        </div>
      </div>
    </div>
  </div>
</template>
