<script setup lang="ts">
import { Plug, Code } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useI18n()

useSeoMeta({
  title: () => `${t('docs.sdkExternalBridge.title')} - haex.space`,
  description: () => t('docs.sdkExternalBridge.subtitle'),
})

// Set table of contents
const tableOfContents = useState('docs-toc')
tableOfContents.value = [
  { id: 'overview', title: t('docs.sdkExternalBridge.toc.overview'), level: 2 },
  { id: 'extensions', title: t('docs.sdkExternalBridge.toc.extensions'), level: 2 },
]
</script>

<template>
  <div>
    <!-- Header -->
    <div class="mb-12">
      <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <NuxtLinkLocale to="/docs" class="hover:text-foreground">{{ t('docs.title') }}</NuxtLinkLocale>
        <span>/</span>
        <NuxtLinkLocale to="/docs/sdk" class="hover:text-foreground">{{ t('docs.nav.sdkReference') }}</NuxtLinkLocale>
        <span>/</span>
        <span>{{ t('docs.nav.sdkExternalBridge') }}</span>
      </div>
      <h1 class="text-4xl font-bold mb-4">{{ t('docs.sdkExternalBridge.title') }}</h1>
      <p class="text-xl text-muted-foreground">{{ t('docs.sdkExternalBridge.subtitle') }}</p>
    </div>

    <!-- Overview -->
    <DocsSection id="overview" :title="t('docs.sdkExternalBridge.sections.overview.title')" :icon="Plug">
      <p class="text-muted-foreground">{{ t('docs.sdkExternalBridge.sections.overview.intro') }}</p>
    </DocsSection>

    <!-- Extensions -->
    <DocsSection id="extensions" :title="t('docs.sdkExternalBridge.sections.extensions.title')" :icon="Code">
      <p class="text-muted-foreground mb-6">{{ t('docs.sdkExternalBridge.sections.extensions.intro') }}</p>

      <DocsAlert type="warning">
        {{ t('docs.sdkExternalBridge.sections.extensions.note') }}
      </DocsAlert>
    </DocsSection>

    <!-- Navigation -->
    <div class="flex justify-between pt-8 border-t mt-12">
      <NuxtLinkLocale to="/docs/sdk/web" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>&larr;</span>
        <span>{{ t('docs.nav.sdkWeb') }}</span>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/docs" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>{{ t('docs.nav.introduction') }}</span>
        <span>&rarr;</span>
      </NuxtLinkLocale>
    </div>
  </div>
</template>
