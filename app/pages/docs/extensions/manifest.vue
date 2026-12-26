<script setup lang="ts">
import { Code, FileJson, Key, Settings, Puzzle } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useI18n()

useSeoMeta({
  title: () => `${t('docs.manifest.title')} - haex.space`,
  description: () => t('docs.manifest.subtitle'),
})

// Set table of contents
const tableOfContents = useState('docs-toc')
tableOfContents.value = [
  { id: 'overview', title: t('docs.manifest.toc.overview'), level: 2 },
  { id: 'required-fields', title: t('docs.manifest.toc.requiredFields'), level: 2 },
  { id: 'optional-fields', title: t('docs.manifest.toc.optionalFields'), level: 2 },
  { id: 'permissions', title: t('docs.manifest.toc.permissions'), level: 2 },
  { id: 'complete-example', title: t('docs.manifest.toc.completeExample'), level: 2 },
]

const code = {
  simpleManifest: `{
  "name": "my-extension",
  "version": "1.0.0",
  "publicKey": "b4401f13f65e576b8a30ff9fd83df82a8bb707e1994d40c99996fe88603cefca",
  "permissions": {}
}`,

  fullManifest: `{
  "name": "notes",
  "version": "1.0.0",
  "publicKey": "b4401f13f65e576b8a30ff9fd83df82a8bb707e1994d40c99996fe88603cefca",
  "displayName": "Notes",
  "description": "Notes that sync between your devices",
  "author": "Jane Doe",
  "homepage": "https://example.com/notes",

  "entry": "index.html",
  "icon": "haextension/icon.png",
  "singleInstance": true,
  "migrationsDir": "database/migrations",

  "permissions": {
    "database": [],
    "filesystem": [
      { "target": "/srv/exports", "operation": "readWrite" }
    ],
    "http": [
      { "target": "https://api.example.com/*", "operation": "GET" }
    ],
    "shell": []
  },

  "i18n": {
    "de": { "name": "Notizen", "description": "Notizen, die zwischen deinen Geräten synchronisiert werden" },
    "en": { "name": "Notes", "description": "Notes that sync between your devices" }
  }
}`,

  permissions: `"permissions": {
  "database": [
    { "target": "<publicKey>__other-extension__*", "operation": "read" }
  ],
  "filesystem": [
    { "target": "/srv/exports", "operation": "readWrite" }
  ],
  "http": [
    { "target": "https://api.example.com/*", "operation": "GET" }
  ]
}`
}

const requiredFields = computed(() => [
  {
    icon: Puzzle,
    name: 'name',
    type: 'string',
    description: t('docs.manifest.fields.name')
  },
  {
    icon: Code,
    name: 'version',
    type: 'string',
    description: t('docs.manifest.fields.version')
  },
  {
    icon: Key,
    name: 'publicKey',
    type: 'string',
    description: t('docs.manifest.fields.publicKey')
  }
])

const optionalFields = computed(() => [
  { name: 'displayName', type: 'string | null', default: 'name', description: t('docs.manifest.fields.displayName') },
  { name: 'author', type: 'string | null', description: t('docs.manifest.fields.author') },
  { name: 'description', type: 'string | null', description: t('docs.manifest.fields.description') },
  { name: 'homepage', type: 'string | null', description: t('docs.manifest.fields.homepage') },
  { name: 'entry', type: 'string | null', default: '"index.html"', description: t('docs.manifest.fields.entry') },
  { name: 'icon', type: 'string | null', description: t('docs.manifest.fields.icon') },
  { name: 'singleInstance', type: 'boolean | null', default: 'false', description: t('docs.manifest.fields.singleInstance') },
  { name: 'migrationsDir', type: 'string | null', description: t('docs.manifest.fields.migrationsDir') },
  { name: 'i18n', type: 'Record<string, { name?: string; description?: string }> | null', description: t('docs.manifest.fields.i18n') },
  { name: 'permissions', type: 'object', default: t('docs.manifest.fields.permissionsDefault'), description: t('docs.manifest.fields.permissions') },
  { name: 'openers', type: 'string[] | null', description: t('docs.manifest.fields.openers') },
  { name: 'tools', type: 'ManifestTool[] | null', description: t('docs.manifest.fields.tools') },
  { name: 'displayMode', type: '"auto" | "window" | "iframe" | null', description: t('docs.manifest.fields.displayMode') },
  { name: 'backend', type: '{ component: string; world: string; resources?: object } | null', description: t('docs.manifest.fields.backend') },
  { name: 'localData', type: '{ clearable?: string[] } | null', description: t('docs.manifest.fields.localData') },
  { name: 'selftest', type: '{ suites: { id: string; name: string }[] } | null', description: t('docs.manifest.fields.selftest') }
])
</script>

<template>
  <div>
    <!-- Header -->
    <div class="mb-12">
      <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <NuxtLinkLocale to="/docs" class="hover:text-foreground">{{ t('docs.title') }}</NuxtLinkLocale>
        <span>/</span>
        <NuxtLinkLocale to="/docs/extensions" class="hover:text-foreground">{{ t('docs.nav.extensions') }}</NuxtLinkLocale>
        <span>/</span>
        <span>{{ t('docs.nav.manifest') }}</span>
      </div>
      <h1 class="text-4xl font-bold mb-4">{{ t('docs.manifest.title') }}</h1>
      <p class="text-xl text-muted-foreground">{{ t('docs.manifest.subtitle') }}</p>
    </div>

    <!-- Overview -->
    <DocsSection id="overview" :title="t('docs.manifest.sections.overview.title')" :icon="FileJson">
      <p class="text-muted-foreground mb-6">{{ t('docs.manifest.sections.overview.intro') }}</p>
      <DocsCodeBlock :code="code.simpleManifest" language="json" />
    </DocsSection>

    <!-- Required Fields -->
    <DocsSection id="required-fields" :title="t('docs.manifest.sections.requiredFields.title')" :icon="Key">
      <p class="text-muted-foreground mb-6">{{ t('docs.manifest.sections.requiredFields.intro') }}</p>

      <div class="space-y-4">
        <ShadcnCard v-for="field in requiredFields" :key="field.name">
          <ShadcnCardContent class="pt-6">
            <div class="flex items-start gap-4">
              <div class="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <component :is="field.icon" class="w-5 h-5 text-primary" />
              </div>
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-1">
                  <code class="text-sm font-semibold">{{ field.name }}</code>
                  <ShadcnBadge variant="secondary" class="text-xs">{{ field.type }}</ShadcnBadge>
                  <ShadcnBadge variant="destructive" class="text-xs">{{ t('docs.manifest.required') }}</ShadcnBadge>
                </div>
                <p class="text-sm text-muted-foreground">{{ field.description }}</p>
              </div>
            </div>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Optional Fields -->
    <DocsSection id="optional-fields" :title="t('docs.manifest.sections.optionalFields.title')" :icon="Settings">
      <p class="text-muted-foreground mb-6">{{ t('docs.manifest.sections.optionalFields.intro') }}</p>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b">
              <th class="text-left py-3 px-4 font-medium">{{ t('docs.manifest.table.field') }}</th>
              <th class="text-left py-3 px-4 font-medium">{{ t('docs.manifest.table.type') }}</th>
              <th class="text-left py-3 px-4 font-medium">{{ t('docs.manifest.table.default') }}</th>
              <th class="text-left py-3 px-4 font-medium">{{ t('docs.manifest.table.description') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="field in optionalFields" :key="field.name" class="border-b last:border-0">
              <td class="py-3 px-4"><code class="text-primary">{{ field.name }}</code></td>
              <td class="py-3 px-4 text-muted-foreground font-mono text-xs">{{ field.type }}</td>
              <td class="py-3 px-4 text-muted-foreground">{{ field.default || '-' }}</td>
              <td class="py-3 px-4 text-muted-foreground">{{ field.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <DocsAlert type="info" class="mt-6">
        {{ t('docs.manifest.sections.optionalFields.signatureNote') }}
      </DocsAlert>
    </DocsSection>

    <!-- Permissions -->
    <DocsSection id="permissions" :title="t('docs.manifest.sections.permissions.title')" :icon="Key">
      <p class="text-muted-foreground mb-6">{{ t('docs.manifest.sections.permissions.intro') }}</p>
      <DocsCodeBlock :code="code.permissions" language="json" />

      <DocsAlert type="info" class="mt-6">
        {{ t('docs.manifest.sections.permissions.note') }}
        <NuxtLinkLocale to="/docs/extensions/permissions" class="underline hover:no-underline ml-1">
          {{ t('docs.manifest.sections.permissions.learnMore') }}
        </NuxtLinkLocale>
      </DocsAlert>
    </DocsSection>

    <!-- Complete Example -->
    <DocsSection id="complete-example" :title="t('docs.manifest.sections.completeExample.title')" :icon="Code">
      <p class="text-muted-foreground mb-6">{{ t('docs.manifest.sections.completeExample.intro') }}</p>
      <DocsCodeBlock :code="code.fullManifest" language="json" />
    </DocsSection>

    <!-- Navigation -->
    <div class="flex justify-between pt-8 border-t mt-12">
      <NuxtLinkLocale to="/docs/extensions" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>&larr;</span>
        <span>{{ t('docs.nav.buildExtension') }}</span>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/docs/extensions/permissions" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>{{ t('docs.nav.permissions') }}</span>
        <span>&rarr;</span>
      </NuxtLinkLocale>
    </div>
  </div>
</template>
