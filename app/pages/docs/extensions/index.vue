<script setup lang="ts">
import { Terminal, Code, Package, Key, Database, Shield, Rocket, FileCode, Settings, Layers, ExternalLink, ChevronRight, Check } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useI18n()

useSeoMeta({
  title: () => `${t('docs.extensions.title')} - haex.space`,
  description: () => t('docs.extensions.subtitle'),
})

// Table of contents for right sidebar
const tableOfContents = useState<Array<{ id: string; title: string; level?: number }>>('docs-toc')
tableOfContents.value = [
  { id: 'overview', title: t('docs.toc.overview'), level: 2 },
  { id: 'prerequisites', title: t('docs.toc.prerequisites'), level: 2 },
  { id: 'quickstart', title: t('docs.toc.quickstart'), level: 2 },
  { id: 'load-dev-extension', title: t('docs.toc.loadDevExtension'), level: 2 },
  { id: 'project-structure', title: t('docs.toc.projectStructure'), level: 2 },
  { id: 'manifest', title: t('docs.toc.manifest'), level: 2 },
  { id: 'sdk-setup', title: t('docs.toc.sdkSetup'), level: 2 },
  { id: 'database', title: t('docs.toc.database'), level: 2 },
  { id: 'storage', title: t('docs.toc.storage'), level: 2 },
  { id: 'filesystem', title: t('docs.toc.filesystem'), level: 2 },
  { id: 'web-requests', title: t('docs.toc.webRequests'), level: 2 },
  { id: 'permissions', title: t('docs.toc.permissions'), level: 2 },
  { id: 'context', title: t('docs.toc.context'), level: 2 },
  { id: 'build-sign', title: t('docs.toc.buildSign'), level: 2 },
  { id: 'publish', title: t('docs.toc.publish'), level: 2 },
]

// Feature definitions for overview section
const overviewFeatures = computed(() => [
  {
    icon: Database,
    title: t('docs.sections.overview.features.database.title'),
    description: t('docs.sections.overview.features.database.description')
  },
  {
    icon: Shield,
    title: t('docs.sections.overview.features.security.title'),
    description: t('docs.sections.overview.features.security.description')
  },
  {
    icon: Layers,
    title: t('docs.sections.overview.features.frameworks.title'),
    description: t('docs.sections.overview.features.frameworks.description')
  },
  {
    icon: Package,
    title: t('docs.sections.overview.features.distribution.title'),
    description: t('docs.sections.overview.features.distribution.description')
  }
])

const prerequisites = computed(() => [
  { name: 'Node.js', description: t('docs.sections.prerequisites.nodejs') },
  { name: `npm, pnpm, yarn ${t('docs.sections.prerequisites.or')} bun`, description: t('docs.sections.prerequisites.packageManager') },
  { name: 'haex-vault 3', description: t('docs.sections.prerequisites.vault'), link: '/install' },
  { name: t('docs.sections.prerequisites.webKnowledge'), description: 'HTML, CSS, JavaScript/TypeScript' }
])

const apiSections = [
  { id: 'storage', key: 'storage', icon: Package, path: '/extensions/storage-api' },
  { id: 'filesystem', key: 'filesystem', icon: FileCode, path: '/extensions/filesystem-api' },
  { id: 'web-requests', key: 'webRequests', icon: ExternalLink, path: '/extensions/web-api' }
]

const publishSteps = ['step1', 'step2', 'step3', 'step4']
const packageManagers = ['npm', 'pnpm', 'yarn', 'bun']

// Tab ids double as the code example file prefix: /extensions/<id>-setup
const frameworks = [
  { id: 'vue', label: 'Vue', icon: 'simple-icons:vuedotjs' },
  { id: 'nuxt', label: 'Nuxt', icon: 'simple-icons:nuxtdotjs' },
  { id: 'react', label: 'React', icon: 'simple-icons:react' },
  { id: 'svelte', label: 'Svelte', icon: 'simple-icons:svelte' },
  { id: 'vanilla', label: 'Vanilla', icon: 'simple-icons:javascript' }
]

// Content paths for code examples
const paths = {
  viteConfig: '/quickstart/vite-config',
  runDev: '/extensions/run-dev',
  devConfig: '/extensions/dev-config',
  manifestBasic: '/extensions/manifest-basic',
  manifestPermissions: '/extensions/manifest-permissions',
  migrations: '/extensions/migrations',
  databaseQueries: '/extensions/database-queries',
  drizzleSetup: '/extensions/drizzle-setup',
  permissionsCheck: '/extensions/permissions-check',
  contextApi: '/extensions/context-api',
  buildSign: '/extensions/build-sign',
  completeExample: '/extensions/complete-example'
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="mb-12">
      <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <NuxtLinkLocale to="/docs" class="hover:text-foreground">{{ t('docs.nav.gettingStarted') }}</NuxtLinkLocale>
        <ChevronRight class="w-4 h-4" />
        <span>{{ t('docs.nav.buildExtension') }}</span>
      </div>
      <h1 class="text-3xl md:text-4xl font-bold mb-4">{{ t('docs.extensions.title') }}</h1>
      <p class="text-lg text-muted-foreground">
        {{ t('docs.extensions.subtitle') }}
      </p>
    </div>

    <!-- Overview -->
    <DocsSection id="overview" :title="t('docs.sections.overview.title')" :icon="Rocket">
      <p class="text-muted-foreground leading-relaxed mb-6">
        {{ t('docs.sections.overview.intro') }}
      </p>
      <DocsFeatureGrid :features="overviewFeatures" />
    </DocsSection>

    <!-- Prerequisites -->
    <DocsSection id="prerequisites" :title="t('docs.sections.prerequisites.title')" :icon="Settings">
      <ShadcnCard>
        <ShadcnCardContent class="pt-6">
          <ul class="space-y-3">
            <li v-for="item in prerequisites" :key="item.name" class="flex items-start gap-3">
              <div class="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <Check class="w-4 h-4 text-primary" />
              </div>
              <div>
                <span class="font-medium">{{ item.name }}</span>
                <span class="text-muted-foreground"> - {{ item.description }}</span>
                <NuxtLinkLocale v-if="item.link" :to="item.link" class="text-primary hover:underline ml-1">
                  {{ t('docs.sections.prerequisites.download') }}
                </NuxtLinkLocale>
              </div>
            </li>
          </ul>
        </ShadcnCardContent>
      </ShadcnCard>
    </DocsSection>

    <!-- Quickstart -->
    <DocsSection id="quickstart" :title="t('docs.sections.quickstart.title')" :icon="Terminal">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sections.quickstart.intro') }}
      </p>

      <div class="space-y-6">
        <DocsStep :number="1" :title="t('docs.sections.quickstart.step1.title')">
          <ShadcnTabs default-value="npm" class="mb-3">
            <ShadcnTabsList class="grid w-full grid-cols-4">
              <ShadcnTabsTrigger v-for="pm in packageManagers" :key="pm" :value="pm" class="flex items-center gap-2">
                <Icon :name="`simple-icons:${pm}`" class="w-4 h-4" />
                {{ pm }}
              </ShadcnTabsTrigger>
            </ShadcnTabsList>
            <ShadcnTabsContent v-for="pm in packageManagers" :key="pm" :value="pm" class="mt-4">
              <DocsCodeBlock :path="`/extensions/install-${pm}`" />
            </ShadcnTabsContent>
          </ShadcnTabs>
          <p class="text-sm text-muted-foreground mb-3">
            {{ t('docs.sections.quickstart.step1.description') }}
          </p>
          <DocsAlert type="info" :title="t('docs.sections.quickstart.step1.note.title')">
            {{ t('docs.sections.quickstart.step1.note.description') }}
          </DocsAlert>
        </DocsStep>

        <DocsStep :number="2" :title="t('docs.sections.quickstart.step2.title')">
          <p class="text-muted-foreground mb-3">
            {{ t('docs.sections.quickstart.step2.description') }}
          </p>
          <DocsAlert type="warning" :title="t('docs.sections.quickstart.step2.warning.title')">
            {{ t('docs.sections.quickstart.step2.warning.description') }}
          </DocsAlert>
        </DocsStep>

        <DocsStep :number="3" :title="t('docs.sections.quickstart.viteConfig.title')">
          <p class="text-muted-foreground mb-3">
            {{ t('docs.sections.quickstart.viteConfig.description') }}
          </p>
          <DocsCodeBlock :path="paths.viteConfig" />
        </DocsStep>

        <DocsStep :number="4" :title="t('docs.sections.quickstart.step3.title')">
          <DocsCodeBlock :path="paths.runDev" />
          <p class="text-sm text-muted-foreground mt-3">
            {{ t('docs.sections.quickstart.step3.description') }}
          </p>
        </DocsStep>
      </div>
    </DocsSection>

    <!-- Load Dev Extension -->
    <DocsSection id="load-dev-extension" :title="t('docs.sections.loadDevExtension.title')" :icon="Code">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sections.loadDevExtension.intro') }}
      </p>

      <div class="space-y-6">
        <DocsStep :number="1" :title="t('docs.sections.loadDevExtension.step1.title')">
          <p class="text-muted-foreground">
            {{ t('docs.sections.loadDevExtension.step1.description') }}
          </p>
        </DocsStep>

        <DocsStep :number="2" :title="t('docs.sections.loadDevExtension.step2.title')">
          <p class="text-muted-foreground mb-3">
            {{ t('docs.sections.loadDevExtension.step2.description') }}
          </p>
          <p class="text-sm text-muted-foreground">
            {{ t('docs.sections.loadDevExtension.step2.hint') }}
          </p>
        </DocsStep>

        <DocsStep :number="3" :title="t('docs.sections.loadDevExtension.step3.title')">
          <p class="text-muted-foreground">
            {{ t('docs.sections.loadDevExtension.step3.description') }}
          </p>
        </DocsStep>
      </div>

      <DocsAlert type="warning" :title="t('docs.sections.loadDevExtension.localOnly.title')" class="mt-6">
        {{ t('docs.sections.loadDevExtension.localOnly.description') }}
      </DocsAlert>

      <h3 class="font-semibold mt-8 mb-3">{{ t('docs.sections.loadDevExtension.config.title') }}</h3>
      <p class="text-muted-foreground mb-4">
        {{ t('docs.sections.loadDevExtension.config.description') }}
      </p>
      <DocsCodeBlock :path="paths.devConfig" />
    </DocsSection>

    <!-- Project Structure -->
    <DocsSection id="project-structure" :title="t('docs.sections.projectStructure.title')" :icon="FileCode">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sections.projectStructure.intro') }}
      </p>
      <ShadcnCard>
        <ShadcnCardContent class="pt-6">
          <pre class="text-sm leading-relaxed"><code>my-extension/
├── haextension/
│   ├── manifest.json      # {{ t('docs.sections.projectStructure.files.manifest') }}
│   ├── public.key         # {{ t('docs.sections.projectStructure.files.publicKey') }}
│   ├── private.key        # {{ t('docs.sections.projectStructure.files.privateKey') }}
│   └── icon.png           # {{ t('docs.sections.projectStructure.files.icon') }}
├── src/
│   ├── main.ts            # {{ t('docs.sections.projectStructure.files.main') }}
│   ├── App.vue            # {{ t('docs.sections.projectStructure.files.app') }}
│   └── database/          # {{ t('docs.sections.projectStructure.files.database') }}
├── haextension.config.json # {{ t('docs.sections.projectStructure.files.config') }}
├── package.json
└── vite.config.ts</code></pre>
        </ShadcnCardContent>
      </ShadcnCard>
    </DocsSection>

    <!-- Manifest -->
    <DocsSection id="manifest" :title="t('docs.sections.manifest.title')" :icon="Code">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sections.manifest.intro') }}
      </p>

      <h3 class="font-semibold mb-3">{{ t('docs.sections.manifest.basic') }}</h3>
      <DocsCodeBlock :path="paths.manifestBasic" class="mb-4" />

      <NuxtLinkLocale to="/docs/extensions/manifest" class="text-primary hover:underline text-sm">
        {{ t('docs.sections.manifest.reference') }} &rarr;
      </NuxtLinkLocale>
    </DocsSection>

    <!-- SDK Setup -->
    <DocsSection id="sdk-setup" :title="t('docs.sections.sdkSetup.title')" :icon="Package">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sections.sdkSetup.intro') }}
      </p>

      <ShadcnTabs default-value="vue" class="mb-6">
        <ShadcnTabsList class="flex w-full">
          <ShadcnTabsTrigger v-for="fw in frameworks" :key="fw.id" :value="fw.id" class="flex-1 flex items-center justify-center gap-2">
            <Icon :name="fw.icon" class="w-4 h-4" />
            {{ fw.label }}
          </ShadcnTabsTrigger>
        </ShadcnTabsList>
        <ShadcnTabsContent v-for="fw in frameworks" :key="fw.id" :value="fw.id" class="mt-4">
          <DocsCodeBlock :path="`/extensions/${fw.id}-setup`" />
        </ShadcnTabsContent>
      </ShadcnTabs>

      <DocsAlert type="info" :title="t('docs.sections.sdkSetup.tip.title')">
        {{ t('docs.sections.sdkSetup.tip.description') }}
      </DocsAlert>
    </DocsSection>

    <!-- Database -->
    <DocsSection id="database" :title="t('docs.sections.database.title')" :icon="Database">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sections.database.intro') }}
      </p>

      <h3 class="font-semibold mb-3">{{ t('docs.sections.database.migrations.title') }}</h3>
      <p class="text-muted-foreground mb-4">
        {{ t('docs.sections.database.migrations.description') }}
      </p>
      <DocsCodeBlock :path="paths.migrations" class="mb-8" />

      <DocsAlert type="warning" :title="t('docs.sections.database.crdt.title')" class="mb-8">
        {{ t('docs.sections.database.crdt.description') }}
      </DocsAlert>

      <h3 class="font-semibold mb-3">{{ t('docs.sections.database.queries.title') }}</h3>
      <p class="text-muted-foreground mb-4">
        {{ t('docs.sections.database.queries.description') }}
      </p>
      <DocsCodeBlock :path="paths.databaseQueries" class="mb-8" />

      <h3 class="font-semibold mb-3">{{ t('docs.sections.database.drizzle.title') }}</h3>
      <p class="text-muted-foreground mb-4">
        {{ t('docs.sections.database.drizzle.description') }}
      </p>
      <DocsCodeBlock :path="paths.drizzleSetup" class="mb-4" />

      <NuxtLinkLocale to="/docs/extensions/database" class="text-primary hover:underline text-sm">
        {{ t('docs.sections.database.reference') }} &rarr;
      </NuxtLinkLocale>
    </DocsSection>

    <!-- Storage, Filesystem, Web Requests -->
    <DocsSection v-for="api in apiSections" :id="api.id" :key="api.id" :title="t(`docs.sections.${api.key}.title`)" :icon="api.icon">
      <p class="text-muted-foreground mb-6">
        {{ t(`docs.sections.${api.key}.intro`) }}
      </p>
      <DocsCodeBlock :path="api.path" />
    </DocsSection>

    <!-- Permissions -->
    <DocsSection id="permissions" :title="t('docs.sections.permissions.title')" :icon="Shield">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sections.permissions.intro') }}
      </p>

      <h3 class="font-semibold mb-3">{{ t('docs.sections.permissions.manifest.title') }}</h3>
      <DocsCodeBlock :path="paths.manifestPermissions" class="mb-8" />

      <h3 class="font-semibold mb-3">{{ t('docs.sections.permissions.checking.title') }}</h3>
      <DocsCodeBlock :path="paths.permissionsCheck" class="mb-4" />

      <NuxtLinkLocale to="/docs/extensions/permissions" class="text-primary hover:underline text-sm">
        {{ t('docs.sections.permissions.reference') }} &rarr;
      </NuxtLinkLocale>
    </DocsSection>

    <!-- Context -->
    <DocsSection id="context" :title="t('docs.sections.context.title')" :icon="Settings">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sections.context.intro') }}
      </p>
      <DocsCodeBlock :path="paths.contextApi" />
    </DocsSection>

    <!-- Build & Sign -->
    <DocsSection id="build-sign" :title="t('docs.sections.buildSign.title')" :icon="Key">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sections.buildSign.intro') }}
      </p>
      <DocsCodeBlock :path="paths.buildSign" class="mb-6" />
      <DocsAlert type="danger" :title="t('docs.sections.buildSign.warning.title')">
        {{ t('docs.sections.buildSign.warning.description') }}
      </DocsAlert>
    </DocsSection>

    <!-- Publish -->
    <DocsSection id="publish" :title="t('docs.sections.publish.title')" :icon="Rocket">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sections.publish.intro') }}
      </p>

      <ShadcnCard class="mb-4">
        <ShadcnCardContent class="pt-6">
          <ol class="space-y-4">
            <li v-for="(step, index) in publishSteps" :key="step" class="flex gap-4">
              <span class="w-6 h-6 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center shrink-0">{{ index + 1 }}</span>
              <div>
                <span class="font-medium">{{ t(`docs.sections.publish.steps.${step}.title`) }}</span>
                <p class="text-sm text-muted-foreground">{{ t(`docs.sections.publish.steps.${step}.description`) }}</p>
              </div>
            </li>
          </ol>
        </ShadcnCardContent>
      </ShadcnCard>

      <NuxtLinkLocale to="/docs/extensions/publishing" class="text-primary hover:underline text-sm">
        {{ t('docs.sections.publish.reference') }} &rarr;
      </NuxtLinkLocale>
    </DocsSection>

    <!-- Complete Example -->
    <DocsSection id="complete-example" :title="t('docs.sections.completeExample.title')" :icon="Code">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sections.completeExample.intro') }}
      </p>
      <DocsCodeBlock :path="paths.completeExample" class="max-h-[600px] overflow-y-auto" />
    </DocsSection>

    <!-- Next Steps -->
    <section class="bg-muted/50 rounded-xl p-8">
      <h2 class="text-xl font-bold mb-4">{{ t('docs.nextSteps.title') }}</h2>
      <div class="grid md:grid-cols-2 gap-4">
        <a
          href="https://github.com/haex-space/vault-sdk"
          target="_blank"
          class="flex items-center gap-3 p-4 rounded-lg border border-border bg-background hover:border-primary/50 transition-colors"
        >
          <div class="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Code class="w-5 h-5 text-primary" />
          </div>
          <div>
            <span class="font-medium">{{ t('docs.nextSteps.sdk.title') }}</span>
            <p class="text-sm text-muted-foreground">{{ t('docs.nextSteps.sdk.description') }}</p>
          </div>
          <ExternalLink class="w-4 h-4 text-muted-foreground ml-auto" />
        </a>
        <NuxtLinkLocale
          to="/marketplace"
          class="flex items-center gap-3 p-4 rounded-lg border border-border bg-background hover:border-primary/50 transition-colors"
        >
          <div class="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Package class="w-5 h-5 text-primary" />
          </div>
          <div>
            <span class="font-medium">{{ t('docs.nextSteps.marketplace.title') }}</span>
            <p class="text-sm text-muted-foreground">{{ t('docs.nextSteps.marketplace.description') }}</p>
          </div>
          <ChevronRight class="w-4 h-4 text-muted-foreground ml-auto" />
        </NuxtLinkLocale>
      </div>
    </section>
  </div>
</template>
