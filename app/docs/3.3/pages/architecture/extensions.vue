<script setup lang="ts">
import { Puzzle, Shield, Database, Monitor, Code, Zap, ChevronRight, RefreshCw } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useI18n()

useSeoMeta({
  title: () => `${t('docs.extArch.title')} - haex.space`,
  description: () => t('docs.extArch.subtitle'),
})

const tableOfContents = useState<Array<{ id: string; title: string; level?: number }>>('docs-toc')
tableOfContents.value = [
  { id: 'overview', title: t('docs.extArch.toc.overview'), level: 2 },
  { id: 'sandbox', title: t('docs.extArch.toc.sandbox'), level: 2 },
  { id: 'lifecycle', title: t('docs.extArch.toc.lifecycle'), level: 2 },
  { id: 'permissions', title: t('docs.extArch.toc.permissions'), level: 2 },
  { id: 'communication', title: t('docs.extArch.toc.communication'), level: 2 },
  { id: 'dev-mode', title: t('docs.extArch.toc.devMode'), level: 2 },
  { id: 'sync-events', title: t('docs.extArch.toc.syncEvents'), level: 2 },
]

// Content paths for code examples
const paths = {
  permissionModel: '/architecture/permission-model',
  permissionEnforcement: '/architecture/permission-enforcement',
  iframeCommunication: '/architecture/iframe-communication',
  extSyncEventListener: '/architecture/ext-sync-event-listener',
}

const features = computed(() => [
  { icon: Shield, title: t('docs.extArch.sections.overview.features.sandbox.title'), description: t('docs.extArch.sections.overview.features.sandbox.description') },
  { icon: Code, title: t('docs.extArch.sections.overview.features.sdk.title'), description: t('docs.extArch.sections.overview.features.sdk.description') },
  { icon: Database, title: t('docs.extArch.sections.overview.features.database.title'), description: t('docs.extArch.sections.overview.features.database.description') },
  { icon: RefreshCw, title: t('docs.extArch.sections.overview.features.sync.title'), description: t('docs.extArch.sections.overview.features.sync.description') },
])

const sandboxRows = computed(() => [
  { aspect: t('docs.extArch.sections.sandbox.table.runtime'), value: t('docs.extArch.sections.sandbox.table.runtimeValue') },
  { aspect: t('docs.extArch.sections.sandbox.table.files'), value: t('docs.extArch.sections.sandbox.table.filesValue') },
  { aspect: t('docs.extArch.sections.sandbox.table.scripts'), value: t('docs.extArch.sections.sandbox.table.scriptsValue') },
  { aspect: t('docs.extArch.sections.sandbox.table.network'), value: t('docs.extArch.sections.sandbox.table.networkValue') },
  { aspect: t('docs.extArch.sections.sandbox.table.rights'), value: t('docs.extArch.sections.sandbox.table.rightsValue') },
  { aspect: t('docs.extArch.sections.sandbox.table.identity'), value: t('docs.extArch.sections.sandbox.table.identityValue') },
])

const permissionBehavior = computed(() => [
  t('docs.extArch.sections.permissions.behavior.confirmed'),
  t('docs.extArch.sections.permissions.behavior.ask'),
  t('docs.extArch.sections.permissions.behavior.scope'),
])

const devSteps = computed(() => [
  t('docs.extArch.sections.devMode.steps.step1'),
  t('docs.extArch.sections.devMode.steps.step2'),
  t('docs.extArch.sections.devMode.steps.step3'),
])

const lifecycleDiagram = computed(() => `flowchart LR
    A["<b>${t('docs.extArch.lifecycleDiagram.open.title')}</b><br><div style='text-align:left'>${t('docs.extArch.lifecycleDiagram.open.detail')}</div>"]
    --> B["<b>${t('docs.extArch.lifecycleDiagram.preview.title')}</b><br><div style='text-align:left'>- ${t('docs.extArch.lifecycleDiagram.preview.verify')}<br>- ${t('docs.extArch.lifecycleDiagram.preview.read')}</div>"]
    --> C["<b>${t('docs.extArch.lifecycleDiagram.confirm.title')}</b><br><div style='text-align:left'>${t('docs.extArch.lifecycleDiagram.confirm.detail')}</div>"]
    --> D["<b>${t('docs.extArch.lifecycleDiagram.install.title')}</b><br><div style='text-align:left'>- ${t('docs.extArch.lifecycleDiagram.install.store')}<br>- ${t('docs.extArch.lifecycleDiagram.install.save')}</div>"]
    --> E["<b>${t('docs.extArch.lifecycleDiagram.sync.title')}</b><br><div style='text-align:left'>${t('docs.extArch.lifecycleDiagram.sync.detail')}</div>"]
    --> F["<b>${t('docs.extArch.lifecycleDiagram.start.title')}</b><br><div style='text-align:left'>- ${t('docs.extArch.lifecycleDiagram.start.verify')}<br>- ${t('docs.extArch.lifecycleDiagram.start.migrate')}</div>"]`)
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="mb-12">
      <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <NuxtLinkLocale to="/docs" class="hover:text-foreground">{{ t('docs.nav.gettingStarted') }}</NuxtLinkLocale>
        <ChevronRight class="w-4 h-4" />
        <NuxtLinkLocale to="/docs/architecture" class="hover:text-foreground">{{ t('docs.architecture.title') }}</NuxtLinkLocale>
        <ChevronRight class="w-4 h-4" />
        <span>{{ t('docs.extArch.title') }}</span>
      </div>
      <h1 class="text-3xl md:text-4xl font-bold mb-4">{{ t('docs.extArch.title') }}</h1>
      <p class="text-lg text-muted-foreground">
        {{ t('docs.extArch.subtitle') }}
      </p>
    </div>

    <!-- Overview -->
    <DocsSection id="overview" :title="t('docs.extArch.sections.overview.title')" :icon="Puzzle">
      <p class="text-muted-foreground leading-relaxed mb-6">
        {{ t('docs.extArch.sections.overview.intro') }}
      </p>

      <div class="grid md:grid-cols-2 gap-4 mb-6">
        <ShadcnCard v-for="feature in features" :key="feature.title">
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base flex items-center gap-2">
              <component :is="feature.icon" class="w-4 h-4 text-primary" />
              {{ feature.title }}
            </ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ feature.description }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Runtime & Sandbox -->
    <DocsSection id="sandbox" :title="t('docs.extArch.sections.sandbox.title')" :icon="Monitor">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.extArch.sections.sandbox.intro') }}
      </p>

      <ShadcnCard class="mb-6">
        <ShadcnCardContent class="pt-6">
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b">
                  <th class="text-left py-2 pr-4">{{ t('docs.extArch.sections.sandbox.table.aspect') }}</th>
                  <th class="text-left py-2 pl-4">{{ t('docs.extArch.sections.sandbox.table.meaning') }}</th>
                </tr>
              </thead>
              <tbody class="text-muted-foreground">
                <tr v-for="row in sandboxRows" :key="row.aspect" class="border-b last:border-0">
                  <td class="py-2 pr-4 font-medium align-top">{{ row.aspect }}</td>
                  <td class="py-2 pl-4">{{ row.value }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ShadcnCardContent>
      </ShadcnCard>

      <DocsAlert type="info" :title="t('docs.extArch.sections.sandbox.displayMode.title')">
        {{ t('docs.extArch.sections.sandbox.displayMode.description') }}
      </DocsAlert>
    </DocsSection>

    <!-- Lifecycle -->
    <DocsSection id="lifecycle" :title="t('docs.extArch.sections.lifecycle.title')" :icon="Zap">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.extArch.sections.lifecycle.intro') }}
      </p>

      <ShadcnCard class="mb-6">
        <ShadcnCardContent class="pt-6">
          <MermaidDiagram :diagram="lifecycleDiagram" />
        </ShadcnCardContent>
      </ShadcnCard>

      <div class="space-y-4">
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.extArch.sections.lifecycle.signature.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.extArch.sections.lifecycle.signature.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>

        <DocsAlert type="info" :title="t('docs.extArch.sections.lifecycle.sync.title')">
          {{ t('docs.extArch.sections.lifecycle.sync.description') }}
        </DocsAlert>
      </div>
    </DocsSection>

    <!-- Permissions -->
    <DocsSection id="permissions" :title="t('docs.extArch.sections.permissions.title')" :icon="Shield">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.extArch.sections.permissions.intro') }}
      </p>

      <DocsCodeBlock :path="paths.permissionModel" class="mb-6" />

      <h3 class="font-semibold mb-4">{{ t('docs.extArch.sections.permissions.types.title') }}</h3>
      <div class="grid md:grid-cols-2 gap-4 mb-6">
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.extArch.sections.permissions.types.database') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <ul class="text-sm text-muted-foreground space-y-1">
              <li><code class="text-primary">read</code> - {{ t('docs.extArch.sections.permissions.types.databaseRead') }}</li>
              <li><code class="text-primary">readWrite</code> - {{ t('docs.extArch.sections.permissions.types.databaseWrite') }}</li>
            </ul>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.extArch.sections.permissions.types.filesystem') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <ul class="text-sm text-muted-foreground space-y-1">
              <li><code class="text-primary">read</code> - {{ t('docs.extArch.sections.permissions.types.filesRead') }}</li>
              <li><code class="text-primary">readWrite</code> - {{ t('docs.extArch.sections.permissions.types.filesWrite') }}</li>
            </ul>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">Web (HTTP)</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <ul class="text-sm text-muted-foreground space-y-1">
              <li><code class="text-primary">GET, POST, … or *</code> - {{ t('docs.extArch.sections.permissions.types.web') }}</li>
            </ul>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">Shell</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <ul class="text-sm text-muted-foreground space-y-1">
              <li><code class="text-primary">execute</code> - {{ t('docs.extArch.sections.permissions.types.shell') }}</li>
            </ul>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
      <p class="text-sm text-muted-foreground mb-8">{{ t('docs.extArch.sections.permissions.types.more') }}</p>

      <h3 class="font-semibold mb-4">{{ t('docs.extArch.sections.permissions.behavior.title') }}</h3>
      <ul class="text-sm text-muted-foreground space-y-2 mb-8">
        <li v-for="item in permissionBehavior" :key="item" class="flex items-start gap-2">
          <span class="w-1.5 h-1.5 rounded-full bg-primary/50 mt-2 shrink-0" />
          <span>{{ item }}</span>
        </li>
      </ul>

      <h3 class="font-semibold mb-4">{{ t('docs.extArch.sections.permissions.enforcement.title') }}</h3>
      <p class="text-muted-foreground mb-4">{{ t('docs.extArch.sections.permissions.enforcement.host') }}</p>
      <p class="text-muted-foreground mb-6">{{ t('docs.extArch.sections.permissions.enforcement.sql') }}</p>
      <DocsCodeBlock :path="paths.permissionEnforcement" />
    </DocsSection>

    <!-- Communication -->
    <DocsSection id="communication" :title="t('docs.extArch.sections.communication.title')" :icon="Code">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.extArch.sections.communication.intro') }}
      </p>

      <h3 class="font-semibold mb-4">{{ t('docs.extArch.sections.communication.iframe.title') }}</h3>
      <DocsCodeBlock :path="paths.iframeCommunication" class="mb-6" />

      <h3 class="font-semibold mb-4">{{ t('docs.extArch.sections.communication.backend.title') }}</h3>
      <p class="text-muted-foreground mb-6">{{ t('docs.extArch.sections.communication.backend.description') }}</p>

      <h3 class="font-semibold mb-4">{{ t('docs.extArch.sections.communication.tools.title') }}</h3>
      <p class="text-muted-foreground">{{ t('docs.extArch.sections.communication.tools.description') }}</p>
    </DocsSection>

    <!-- Dev Mode -->
    <DocsSection id="dev-mode" :title="t('docs.extArch.sections.devMode.title')" :icon="Code">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.extArch.sections.devMode.intro') }}
      </p>

      <ol class="text-sm text-muted-foreground space-y-2 mb-6 list-decimal pl-5">
        <li v-for="step in devSteps" :key="step">{{ step }}</li>
      </ol>

      <div class="space-y-4 mb-6">
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.extArch.sections.devMode.features.hotReload.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.extArch.sections.devMode.features.hotReload.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.extArch.sections.devMode.features.localOnly.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.extArch.sections.devMode.features.localOnly.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>

      <DocsAlert type="warning" :title="t('docs.extArch.sections.devMode.important.title')">
        {{ t('docs.extArch.sections.devMode.important.description') }}
      </DocsAlert>
    </DocsSection>

    <!-- Sync Events -->
    <DocsSection id="sync-events" :title="t('docs.extArch.sections.syncEvents.title')" :icon="RefreshCw">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.extArch.sections.syncEvents.intro') }}
      </p>

      <DocsCodeBlock :path="paths.extSyncEventListener" class="mb-6" />

      <DocsAlert type="info" :title="t('docs.extArch.sections.syncEvents.filtered.title')">
        {{ t('docs.extArch.sections.syncEvents.filtered.description') }}
      </DocsAlert>
    </DocsSection>

    <!-- Next Links -->
    <div class="flex flex-col sm:flex-row justify-between gap-4 pt-8 border-t mt-12">
      <NuxtLinkLocale to="/docs/architecture/sync" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>&larr;</span>
        <span>{{ t('docs.sync.title') }}</span>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/docs/architecture/database" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>{{ t('docs.architecture.nav.database') }}</span>
        <span>&rarr;</span>
      </NuxtLinkLocale>
    </div>
  </div>
</template>
