<script setup lang="ts">
import { Code, Database, HardDrive, FolderOpen, Globe, Settings, Palette, Languages, Layers } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useI18n()

useSeoMeta({
  title: () => `${t('docs.sdk.title')} - haex.space`,
  description: () => t('docs.sdk.subtitle'),
})

// Set table of contents
const tableOfContents = useState('docs-toc')
tableOfContents.value = [
  { id: 'overview', title: t('docs.sdk.toc.overview'), level: 2 },
  { id: 'installation', title: t('docs.sdk.toc.installation'), level: 2 },
  { id: 'framework-setup', title: t('docs.sdk.toc.frameworkSetup'), level: 2 },
  { id: 'client-api', title: t('docs.sdk.toc.clientApi'), level: 2 },
  { id: 'context', title: t('docs.sdk.toc.context'), level: 2 },
  { id: 'events', title: t('docs.sdk.toc.events'), level: 2 },
  { id: 'more-apis', title: t('docs.sdk.toc.moreApis'), level: 2 },
]

const code = {
  install: 'npm install @haex-space/vault-sdk'
}

const apiModules = computed(() => [
  {
    icon: Database,
    title: t('docs.sdk.modules.database.title'),
    description: t('docs.sdk.modules.database.description'),
    href: '/docs/sdk/database'
  },
  {
    icon: HardDrive,
    title: t('docs.sdk.modules.storage.title'),
    description: t('docs.sdk.modules.storage.description'),
    href: '/docs/sdk/storage'
  },
  {
    icon: FolderOpen,
    title: t('docs.sdk.modules.filesystem.title'),
    description: t('docs.sdk.modules.filesystem.description'),
    href: '/docs/sdk/filesystem'
  },
  {
    icon: Globe,
    title: t('docs.sdk.modules.web.title'),
    description: t('docs.sdk.modules.web.description'),
    href: '/docs/sdk/web'
  }
])

// permission: a manifest category or runtime permission kind; null means none is needed
const otherApis = computed(() => [
  { accessor: 'client.passwords', description: t('docs.sdk.sections.moreApis.rows.passwords'), permission: 'passwords' },
  { accessor: 'client.contacts', description: t('docs.sdk.sections.moreApis.rows.contacts'), permission: 'contacts' },
  { accessor: 'client.mail', description: t('docs.sdk.sections.moreApis.rows.mail'), permission: 'mail' },
  { accessor: 'client.shell', description: t('docs.sdk.sections.moreApis.rows.shell'), permission: 'shell' },
  { accessor: 'client.remoteStorage', description: t('docs.sdk.sections.moreApis.rows.remoteStorage'), permission: 'remoteStorage' },
  { accessor: 'client.encryptedFolders', description: t('docs.sdk.sections.moreApis.rows.encryptedFolders'), permission: 'remoteStorage, encryptedFolder' },
  { accessor: 'client.models', description: t('docs.sdk.sections.moreApis.rows.models'), permission: 'runtime' },
  { accessor: 'client.peers', description: t('docs.sdk.sections.moreApis.rows.peers'), permission: 'peers' },
  { accessor: 'client.backend', description: t('docs.sdk.sections.moreApis.rows.backend'), permission: 'backend (manifest)' },
  { accessor: 'client.tools', description: t('docs.sdk.sections.moreApis.rows.tools'), permission: 'tools (manifest)' },
  { accessor: 'client.openers', description: t('docs.sdk.sections.moreApis.rows.openers'), permission: 'openers (manifest)' },
  { accessor: 'client.notifications', description: t('docs.sdk.sections.moreApis.rows.notifications'), permission: 'notifications' },
  { accessor: 'client.header', description: t('docs.sdk.sections.moreApis.rows.header'), permission: null },
  { accessor: 'client.tab', description: t('docs.sdk.sections.moreApis.rows.tab'), permission: null },
  { accessor: 'client.dialog', description: t('docs.sdk.sections.moreApis.rows.dialog'), permission: null }
])
</script>

<template>
  <div>
    <!-- Header -->
    <div class="mb-12">
      <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <NuxtLinkLocale to="/docs" class="hover:text-foreground">{{ t('docs.title') }}</NuxtLinkLocale>
        <span>/</span>
        <span>{{ t('docs.nav.sdkReference') }}</span>
      </div>
      <h1 class="text-4xl font-bold mb-4">{{ t('docs.sdk.title') }}</h1>
      <p class="text-xl text-muted-foreground">{{ t('docs.sdk.subtitle') }}</p>
    </div>

    <!-- Overview -->
    <DocsSection id="overview" :title="t('docs.sdk.sections.overview.title')" :icon="Code">
      <p class="text-muted-foreground mb-6">{{ t('docs.sdk.sections.overview.intro') }}</p>

      <div class="grid md:grid-cols-2 gap-4">
        <NuxtLinkLocale
          v-for="module in apiModules"
          :key="module.href"
          :to="module.href"
          class="group"
        >
          <ShadcnCard class="h-full transition-colors hover:border-primary/50">
            <ShadcnCardHeader class="pb-2">
              <ShadcnCardTitle class="text-base flex items-center gap-2">
                <component :is="module.icon" class="w-4 h-4 text-primary" />
                {{ module.title }}
              </ShadcnCardTitle>
            </ShadcnCardHeader>
            <ShadcnCardContent>
              <p class="text-sm text-muted-foreground">{{ module.description }}</p>
            </ShadcnCardContent>
          </ShadcnCard>
        </NuxtLinkLocale>
      </div>
    </DocsSection>

    <!-- Installation -->
    <DocsSection id="installation" :title="t('docs.sdk.sections.installation.title')" :icon="Code">
      <p class="text-muted-foreground mb-6">{{ t('docs.sdk.sections.installation.intro') }}</p>
      <DocsCodeBlock :code="code.install" language="bash" />
    </DocsSection>

    <!-- Framework Setup -->
    <DocsSection id="framework-setup" :title="t('docs.sdk.sections.frameworkSetup.title')" :icon="Settings">
      <p class="text-muted-foreground mb-6">{{ t('docs.sdk.sections.frameworkSetup.intro') }}</p>

      <h4 class="font-medium mb-3">{{ t('docs.sdk.sections.frameworkSetup.manifestTitle') }}</h4>
      <p class="text-sm text-muted-foreground mb-3">{{ t('docs.sdk.sections.frameworkSetup.manifestNote') }}</p>
      <DocsCodeBlock path="/sdk/manifest-ts" class="mb-6" />

      <DocsAlert type="info" class="mb-6">
        {{ t('docs.sdk.sections.frameworkSetup.hookNote') }}
      </DocsAlert>

      <ShadcnTabs default-value="vue" class="w-full">
        <ShadcnTabsList class="grid w-full grid-cols-3 sm:grid-cols-6 h-auto">
          <ShadcnTabsTrigger value="vue" class="flex items-center gap-2">
            <Icon name="simple-icons:vuedotjs" class="w-4 h-4" />
            Vue
          </ShadcnTabsTrigger>
          <ShadcnTabsTrigger value="react" class="flex items-center gap-2">
            <Icon name="simple-icons:react" class="w-4 h-4" />
            React
          </ShadcnTabsTrigger>
          <ShadcnTabsTrigger value="svelte" class="flex items-center gap-2">
            <Icon name="simple-icons:svelte" class="w-4 h-4" />
            Svelte
          </ShadcnTabsTrigger>
          <ShadcnTabsTrigger value="nuxt" class="flex items-center gap-2">
            <Icon name="simple-icons:nuxt" class="w-4 h-4" />
            Nuxt
          </ShadcnTabsTrigger>
          <ShadcnTabsTrigger value="vite" class="flex items-center gap-2">
            <Icon name="simple-icons:vite" class="w-4 h-4" />
            Vite
          </ShadcnTabsTrigger>
          <ShadcnTabsTrigger value="vanilla" class="flex items-center gap-2">
            <Icon name="simple-icons:javascript" class="w-4 h-4" />
            Vanilla
          </ShadcnTabsTrigger>
        </ShadcnTabsList>

        <ShadcnTabsContent value="vue" class="space-y-4">
          <h4 class="font-medium">{{ t('docs.sdk.sections.frameworkSetup.setup') }}</h4>
          <DocsCodeBlock path="/sdk/vue-setup" />
          <h4 class="font-medium">{{ t('docs.sdk.sections.frameworkSetup.usage') }}</h4>
          <DocsCodeBlock path="/sdk/vue-usage" />
        </ShadcnTabsContent>

        <ShadcnTabsContent value="react" class="space-y-4">
          <h4 class="font-medium">{{ t('docs.sdk.sections.frameworkSetup.setup') }}</h4>
          <DocsCodeBlock path="/sdk/react-setup" />
          <h4 class="font-medium">{{ t('docs.sdk.sections.frameworkSetup.usage') }}</h4>
          <DocsCodeBlock path="/sdk/react-usage" />
        </ShadcnTabsContent>

        <ShadcnTabsContent value="svelte" class="space-y-4">
          <h4 class="font-medium">{{ t('docs.sdk.sections.frameworkSetup.setup') }}</h4>
          <DocsCodeBlock path="/sdk/svelte-setup" />
          <h4 class="font-medium">{{ t('docs.sdk.sections.frameworkSetup.usage') }}</h4>
          <DocsCodeBlock path="/sdk/svelte-usage" />
        </ShadcnTabsContent>

        <ShadcnTabsContent value="nuxt" class="space-y-4">
          <p class="text-sm text-muted-foreground">{{ t('docs.sdk.sections.frameworkSetup.nuxtNote') }}</p>
          <h4 class="font-medium">{{ t('docs.sdk.sections.frameworkSetup.setup') }}</h4>
          <DocsCodeBlock path="/sdk/nuxt-setup" />
          <h4 class="font-medium">{{ t('docs.sdk.sections.frameworkSetup.usage') }}</h4>
          <DocsCodeBlock path="/sdk/nuxt-usage" />
        </ShadcnTabsContent>

        <ShadcnTabsContent value="vite" class="space-y-4">
          <p class="text-sm text-muted-foreground">{{ t('docs.sdk.sections.frameworkSetup.viteNote') }}</p>
          <h4 class="font-medium">{{ t('docs.sdk.sections.frameworkSetup.setup') }}</h4>
          <DocsCodeBlock path="/sdk/vite-setup" />
        </ShadcnTabsContent>

        <ShadcnTabsContent value="vanilla" class="space-y-4">
          <h4 class="font-medium">{{ t('docs.sdk.sections.frameworkSetup.setup') }}</h4>
          <DocsCodeBlock path="/sdk/vanilla-setup" />
        </ShadcnTabsContent>
      </ShadcnTabs>
    </DocsSection>

    <!-- Client API -->
    <DocsSection id="client-api" :title="t('docs.sdk.sections.clientApi.title')" :icon="Code">
      <p class="text-muted-foreground mb-6">{{ t('docs.sdk.sections.clientApi.intro') }}</p>
      <DocsCodeBlock path="/sdk/client-api" />

      <DocsAlert type="info" class="mt-6">
        {{ t('docs.sdk.sections.clientApi.limits') }}
      </DocsAlert>
    </DocsSection>

    <!-- Context -->
    <DocsSection id="context" :title="t('docs.sdk.sections.context.title')" :icon="Palette">
      <p class="text-muted-foreground mb-6">{{ t('docs.sdk.sections.context.intro') }}</p>
      <DocsCodeBlock path="/sdk/context" />

      <div class="mt-6 grid md:grid-cols-3 gap-4">
        <ShadcnCard>
          <ShadcnCardContent class="pt-6">
            <div class="flex items-center gap-2 mb-2">
              <Palette class="w-4 h-4 text-primary" />
              <span class="font-medium">theme</span>
            </div>
            <p class="text-sm text-muted-foreground">{{ t('docs.sdk.sections.context.themeDesc') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardContent class="pt-6">
            <div class="flex items-center gap-2 mb-2">
              <Languages class="w-4 h-4 text-primary" />
              <span class="font-medium">locale</span>
            </div>
            <p class="text-sm text-muted-foreground">{{ t('docs.sdk.sections.context.localeDesc') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardContent class="pt-6">
            <div class="flex items-center gap-2 mb-2">
              <Settings class="w-4 h-4 text-primary" />
              <span class="font-medium">platform</span>
            </div>
            <p class="text-sm text-muted-foreground">{{ t('docs.sdk.sections.context.platformDesc') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Events -->
    <DocsSection id="events" :title="t('docs.sdk.sections.events.title')" :icon="Code">
      <p class="text-muted-foreground mb-6">{{ t('docs.sdk.sections.events.intro') }}</p>
      <DocsCodeBlock path="/sdk/events" />
    </DocsSection>

    <!-- More APIs -->
    <DocsSection id="more-apis" :title="t('docs.sdk.sections.moreApis.title')" :icon="Layers">
      <p class="text-muted-foreground mb-6">{{ t('docs.sdk.sections.moreApis.intro') }}</p>

      <div class="overflow-x-auto rounded-lg border">
        <table class="w-full text-sm">
          <thead class="bg-muted/50 text-left">
            <tr>
              <th class="px-4 py-2 font-medium">{{ t('docs.sdk.sections.moreApis.columns.accessor') }}</th>
              <th class="px-4 py-2 font-medium">{{ t('docs.sdk.sections.moreApis.columns.description') }}</th>
              <th class="px-4 py-2 font-medium">{{ t('docs.sdk.sections.moreApis.columns.permission') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="api in otherApis" :key="api.accessor" class="border-t align-top">
              <td class="px-4 py-2 whitespace-nowrap"><code>{{ api.accessor }}</code></td>
              <td class="px-4 py-2 text-muted-foreground">{{ api.description }}</td>
              <td class="px-4 py-2 text-muted-foreground">
                <template v-if="api.permission === 'runtime'">{{ t('docs.sdk.sections.moreApis.permissions.runtime') }}</template>
                <code v-else-if="api.permission">{{ api.permission }}</code>
                <template v-else>{{ t('docs.sdk.sections.moreApis.permissions.none') }}</template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <DocsAlert type="warning" class="mt-6">
        {{ t('docs.sdk.sections.moreApis.unsupported') }}
      </DocsAlert>
    </DocsSection>

    <!-- Navigation -->
    <div class="flex justify-between pt-8 border-t mt-12">
      <NuxtLinkLocale to="/docs/extensions/publishing" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>&larr;</span>
        <span>{{ t('docs.nav.publishing') }}</span>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/docs/sdk/database" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>{{ t('docs.nav.sdkDatabase') }}</span>
        <span>&rarr;</span>
      </NuxtLinkLocale>
    </div>
  </div>
</template>
