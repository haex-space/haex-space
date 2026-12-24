<script setup lang="ts">
import { ExternalLink, Shield, Key, Fingerprint } from '@lucide/vue'
import type { DownloadItem } from '~/components/DownloadLinks.vue'

const { t } = useI18n()

useSeoMeta({
  title: 'Download haex-pass - haex.space',
  description: 'Download the haex-pass browser extension for Firefox and Chrome. Secure password management integrated with haex-vault.',
})

interface HaexPassRelease {
  version: string
  assets: Array<{ name: string, browser_download_url: string, size: number }>
}

const { data: release, pending, error } = await useFetch<HaexPassRelease>('/api/releases/haex-pass')

const version = computed(() => release.value?.version ?? '...')

function resolveDownload(label: string, extension: string): DownloadItem {
  const asset = release.value?.assets.find((a) => a.name.endsWith(extension))
  return asset
    ? { label, url: asset.browser_download_url, size: formatBytes(asset.size, 1) }
    : { label }
}

const browsers = computed(() => [
  {
    id: 'firefox',
    name: 'Firefox',
    icon: 'simple-icons:firefox',
    description: t('downloadPass.firefox.description'),
    downloads: [resolveDownload(t('downloadPass.firefox.addon'), '.xpi')],
  },
  {
    id: 'chrome',
    name: 'Chrome / Chromium',
    icon: 'simple-icons:googlechrome',
    description: t('downloadPass.chrome.description'),
    downloads: [resolveDownload(t('downloadPass.chrome.extension'), '.zip')],
  },
])

const features = computed(() => [
  {
    icon: Shield,
    title: t('downloadPass.features.secure.title'),
    description: t('downloadPass.features.secure.description'),
  },
  {
    icon: Key,
    title: t('downloadPass.features.autofill.title'),
    description: t('downloadPass.features.autofill.description'),
  },
  {
    icon: Fingerprint,
    title: t('downloadPass.features.integration.title'),
    description: t('downloadPass.features.integration.description'),
  },
])
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="container mx-auto px-4 py-16 text-center">
      <ShadcnBadge variant="secondary" class="mb-4">
        {{ t('downloadPass.badge') }}
      </ShadcnBadge>
      <h1 class="text-4xl md:text-5xl font-bold tracking-tight mb-4">
        {{ t('downloadPass.title') }}
      </h1>
      <p class="text-xl text-muted-foreground max-w-2xl mx-auto mb-4">
        {{ t('downloadPass.subtitle') }}
      </p>
      <p class="text-sm text-muted-foreground">
        {{ t('downloadPass.currentVersion') }}: <span class="font-mono">v{{ version }}</span>
        <a
          href="https://github.com/haex-space/haextension/releases"
          target="_blank"
          class="inline-flex items-center gap-1 ml-2 text-primary hover:underline"
        >
          {{ t('downloadPass.allReleases') }}
          <ExternalLink class="w-3 h-3" />
        </a>
      </p>
    </section>

    <!-- Browser Downloads -->
    <section class="container mx-auto px-4 pb-12">
      <h2 class="text-2xl font-bold mb-6">{{ t('downloadPass.browsers') }}</h2>
      <div class="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        <ShadcnCard v-for="browser in browsers" :key="browser.id" class="relative overflow-hidden">
          <ShadcnCardHeader>
            <div class="flex items-center gap-3 mb-2">
              <div class="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Icon :name="browser.icon" class="w-6 h-6 text-primary" />
              </div>
              <div>
                <ShadcnCardTitle>{{ browser.name }}</ShadcnCardTitle>
                <p class="text-sm text-muted-foreground">v{{ version }}</p>
              </div>
            </div>
            <ShadcnCardDescription>
              {{ browser.description }}
            </ShadcnCardDescription>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <DownloadLinks :items="browser.downloads" :pending="pending" :has-release="!!release" :failed="!!error && error.statusCode !== 404" />
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </section>

    <!-- Installation Instructions -->
    <section class="container mx-auto px-4 pb-12">
      <h2 class="text-2xl font-bold mb-6 text-center">{{ t('downloadPass.installation.title') }}</h2>
      <div class="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        <ShadcnCard>
          <ShadcnCardHeader>
            <ShadcnCardTitle class="flex items-center gap-2">
              <Icon name="simple-icons:firefox" class="w-5 h-5" />
              Firefox
            </ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <ol class="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
              <li>{{ t('downloadPass.installation.firefox.step1') }}</li>
              <li>{{ t('downloadPass.installation.firefox.step2') }}</li>
              <li>{{ t('downloadPass.installation.firefox.step3') }}</li>
            </ol>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardHeader>
            <ShadcnCardTitle class="flex items-center gap-2">
              <Icon name="simple-icons:googlechrome" class="w-5 h-5" />
              Chrome / Chromium
            </ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <ol class="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
              <li>{{ t('downloadPass.installation.chrome.step1') }}</li>
              <li>{{ t('downloadPass.installation.chrome.step2') }}</li>
              <li>{{ t('downloadPass.installation.chrome.step3') }}</li>
              <li>{{ t('downloadPass.installation.chrome.step4') }}</li>
            </ol>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </section>

    <!-- Features -->
    <section class="container mx-auto px-4 py-16">
      <h2 class="text-2xl font-bold text-center mb-8">
        {{ t('downloadPass.whyHaexPass') }}
      </h2>
      <div class="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        <ShadcnCard v-for="feature in features" :key="feature.title">
          <ShadcnCardHeader>
            <div class="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
              <component :is="feature.icon" class="w-5 h-5 text-primary" />
            </div>
            <ShadcnCardTitle class="text-lg">{{ feature.title }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ feature.description }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </section>
  </div>
</template>
