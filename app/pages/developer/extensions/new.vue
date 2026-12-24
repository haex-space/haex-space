<script setup lang="ts">
import { toast } from 'vue-sonner'
import { ArrowLeft, Loader2, FileArchive, CheckCircle2, AlertCircle } from '@lucide/vue'
import { useMarketplaceStore } from '~/stores/marketplace'
import { useExtensionUpload } from '~/composables/useExtensionUpload'

const { t } = useI18n()
const localePath = useLocalePath()
const store = useMarketplaceStore()

useSeoMeta({
  title: () => `${t('developer.extensions.new.title')} - haex.space`,
  description: () => t('developer.extensions.new.upload.description'),
})

// Use composable for file upload
const {
  file,
  manifest,
  iconUrl,
  parseError,
  isValid: isValidExtension,
  processFile,
  clear: clearFile,
  getIconFile,
} = useExtensionUpload()

// Submission state
const creating = ref(false)
const error = ref('')

// Clear error when file changes
watch(file, () => {
  error.value = ''
})

// Handle form submission
async function handleSubmit() {
  if (!file.value || !manifest.value) return

  creating.value = true
  error.value = ''

  const slug = manifest.value.name

  try {
    // Try to create the extension first
    try {
      await store.createExtension({
        name: manifest.value.name,
        slug,
        publicKey: manifest.value.publicKey,
        shortDescription: manifest.value.description || `${manifest.value.name} extension`,
        description: manifest.value.description || undefined,
      })
    } catch (createErr: unknown) {
      // If extension already exists, that's fine - we'll just upload a new version
      const message = createErr instanceof Error ? createErr.message : ''
      if (!message.includes('already taken') && !message.includes('already exists')) {
        throw createErr
      }
    }

    // Upload the bundle with version info and manifest
    await store.uploadExtensionBundle(slug, file.value, manifest.value.version, manifest.value)

    // Upload icon if available
    const iconFile = await getIconFile()
    if (iconFile) {
      try {
        await store.uploadExtensionIcon(slug, iconFile)
      } catch (iconErr) {
        toast.error(t('developer.extensions.edit.iconUploadFailed'), { description: errorMessage(iconErr) })
        // Don't fail the whole submission for icon upload failure
      }
    }

    toast.success(t('developer.extensions.new.created'))
    await navigateTo(localePath(`/developer/extensions/${slug}`))
  } catch (err: unknown) {
    // A version that already exists concerns the chosen file and stays beside it
    if (errorMessage(err)?.includes('Version already exists')) {
      error.value = t('developer.extensions.new.upload.versionExists')
    } else {
      toast.error(t('developer.extensions.new.createFailed'), { description: errorMessage(err) })
    }
  } finally {
    creating.value = false
  }
}
</script>

<template>
  <div class="container mx-auto px-4 py-8">
    <div class="max-w-2xl mx-auto space-y-6">
      <!-- Back Link -->
      <NuxtLinkLocale to="/developer/extensions" class="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft class="h-4 w-4" />
        {{ t('developer.extensions.title') }}
      </NuxtLinkLocale>

      <!-- Header -->
      <div>
        <h1 class="text-3xl font-bold">{{ t('developer.extensions.new.title') }}</h1>
        <p class="text-muted-foreground mt-1">
          {{ t('developer.extensions.new.upload.description') }}
        </p>
      </div>

      <!-- Upload Area -->
      <ShadcnCard>
        <ShadcnCardContent class="pt-6">
          <div v-if="!manifest" class="space-y-4">
            <DeveloperBundleDropzone :invalid="!!parseError" @select="processFile" />

            <!-- Parse Error -->
            <div v-if="parseError" class="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle class="h-4 w-4" />
              {{ parseError }}
            </div>
          </div>

          <!-- Parsed Extension Info -->
          <div v-else class="space-y-6">
            <!-- File Info -->
            <div class="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
              <img v-if="iconUrl" :src="iconUrl" alt="" class="h-10 w-10 rounded object-contain" />
              <FileArchive v-else class="h-10 w-10 text-primary" />
              <div class="flex-1 min-w-0">
                <p class="font-medium truncate">{{ file?.name }}</p>
                <p class="text-sm text-muted-foreground">
                  {{ formatBytes(file?.size ?? 0, 1) }}
                </p>
              </div>
              <ShadcnButton variant="ghost" size="sm" @click="clearFile">
                {{ t('common.remove') }}
              </ShadcnButton>
            </div>

            <!-- Extension Details -->
            <div class="space-y-4">
              <div class="flex items-center gap-2 text-primary">
                <CheckCircle2 class="h-5 w-5" />
                <span class="font-medium">{{ t('developer.extensions.new.upload.valid') }}</span>
              </div>

              <div class="grid gap-3 text-sm">
                <div class="flex justify-between py-2 border-b">
                  <span class="text-muted-foreground">{{ t('developer.extensions.new.name') }}</span>
                  <span class="font-medium">{{ manifest.name }}</span>
                </div>
                <div class="flex justify-between py-2 border-b">
                  <span class="text-muted-foreground">{{ t('developer.extensions.version.number') }}</span>
                  <span class="font-mono">{{ manifest.version }}</span>
                </div>
                <div class="flex justify-between py-2 border-b">
                  <span class="text-muted-foreground">{{ t('developer.extensions.new.upload.author') }}</span>
                  <span>{{ manifest.author }}</span>
                </div>
                <div v-if="manifest.description" class="py-2 border-b">
                  <span class="text-muted-foreground block mb-1">{{ t('developer.extensions.new.description') }}</span>
                  <span>{{ manifest.description }}</span>
                </div>
                <div class="py-2 border-b">
                  <span class="text-muted-foreground block mb-1">{{ t('developer.extensions.new.publicKey') }}</span>
                  <span class="font-mono text-xs break-all">{{ manifest.publicKey }}</span>
                </div>
                <div v-if="manifest.permissions?.http?.length" class="py-2">
                  <span class="text-muted-foreground block mb-1">{{ t('developer.extensions.new.upload.permissions') }}</span>
                  <div class="flex flex-wrap gap-1">
                    <ShadcnBadge v-for="perm in manifest.permissions.http" :key="perm.target" variant="secondary">
                      {{ perm.target }}
                    </ShadcnBadge>
                  </div>
                </div>
              </div>
            </div>

            <!-- Error -->
            <div v-if="error" class="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle class="h-4 w-4" />
              {{ error }}
            </div>

            <!-- Submit -->
            <div class="flex gap-4 pt-4">
              <ShadcnButton @click="handleSubmit" :disabled="creating || !isValidExtension">
                <Loader2 v-if="creating" class="h-4 w-4 mr-2 animate-spin" />
                {{ creating ? t('developer.extensions.new.creating') : t('developer.extensions.new.submit') }}
              </ShadcnButton>
              <ShadcnButton variant="outline" @click="clearFile">
                {{ t('common.cancel') }}
              </ShadcnButton>
            </div>
          </div>
        </ShadcnCardContent>
      </ShadcnCard>
    </div>
  </div>
</template>
