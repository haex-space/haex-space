<script setup lang="ts">
import { Shield, Database, FolderOpen, Globe, CheckCircle, XCircle, HelpCircle } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useI18n()

useSeoMeta({
  title: () => `${t('docs.permissions.title')} - haex.space`,
  description: () => t('docs.permissions.subtitle'),
})

// Set table of contents
const tableOfContents = useState('docs-toc')
tableOfContents.value = [
  { id: 'overview', title: t('docs.permissions.toc.overview'), level: 2 },
  { id: 'permission-types', title: t('docs.permissions.toc.permissionTypes'), level: 2 },
  { id: 'database-permissions', title: t('docs.permissions.toc.database'), level: 3 },
  { id: 'filesystem-permissions', title: t('docs.permissions.toc.filesystem'), level: 3 },
  { id: 'http-permissions', title: t('docs.permissions.toc.http'), level: 3 },
  { id: 'checking-permissions', title: t('docs.permissions.toc.checking'), level: 2 },
  { id: 'requesting-permissions', title: t('docs.permissions.toc.requesting'), level: 2 },
  { id: 'best-practices', title: t('docs.permissions.toc.bestPractices'), level: 2 },
]

const code = {
  manifestPermissions: `{
  "permissions": {
    "database": [
      { "target": "<publicKey>__other-extension__items", "operation": "read" }
    ],
    "filesystem": [
      { "target": "/srv/exports", "operation": "readWrite" }
    ],
    "http": [
      { "target": "https://api.example.com/*", "operation": "GET" }
    ],
    "shell": []
  }
}`,

  databasePermissions: `// All tables of another extension: <publicKey>__<name>__*
{ "target": "<publicKey>__other-extension__*", "operation": "read" }

// One table, read and write:
{ "target": "<publicKey>__other-extension__items", "operation": "readWrite" }

// Operations for database: "read" | "readWrite"
// The SDK's permission check uses a simplified pair: "read" | "write"`,

  databaseAccess: `// Table name of another extension
const otherTable = client.getDependencyTableName(
  '<publicKey of the other extension>',
  'other-extension',
  'items'
)

// Needs the permission entry shown above
const rows = await client.query(\`SELECT id FROM \${otherTable}\`)`,

  filesystemPermissions: `// A folder and everything below it
{ "target": "/srv/exports", "operation": "readWrite" }

// The same folder, with an optional trailing /*
{ "target": "/srv/exports/*", "operation": "read" }

// A single file
{ "target": "/srv/exports/report.json", "operation": "read" }

// Every file (highlighted as a warning in the install dialog)
{ "target": "*", "operation": "read" }`,

  httpPermissions: `// Every path below a prefix, GET only
{ "target": "https://api.example.com/v1/*", "operation": "GET" }

// One exact path, every method (no operation = "*")
{ "target": "https://api.example.com/v1/status" }

// A domain and all its subdomains, any scheme and port
{ "target": "example.org" }

// Only the subdomains
{ "target": "*.example.org" }

// A program on this computer, on any port
{ "target": "http://localhost:*/*" }

// A device in the own network, by address or by name
{ "target": "http://192.168.1.20:8123/*" }
{ "target": "lan+https://nas.example.org/*" }

// A WebSocket: write http for ws and https for wss, a ws or wss target is invalid
{ "target": "https://api.example.com/socket", "operation": "connect" }`
}

const kinds = computed(() => [
  { category: 'database', actions: 'read, readWrite', target: t('docs.permissions.kinds.database') },
  { category: 'filesystem', actions: 'read, readWrite', target: t('docs.permissions.kinds.filesystem') },
  { category: 'http', actions: t('docs.permissions.kinds.httpActions'), target: t('docs.permissions.kinds.http') },
  { category: 'notifications', actions: 'show', target: '*' },
  { category: 'passwords', actions: 'read, readWrite', target: t('docs.permissions.kinds.passwords') },
  { category: 'remoteStorage', actions: 'read, readWrite, add', target: t('docs.permissions.kinds.remoteStorage') },
  { category: 'mail', actions: 'fetch, send, poll', target: t('docs.permissions.kinds.mail') },
  { category: 'shell', actions: 'execute', target: t('docs.permissions.kinds.shell') },
  { category: 'contacts', actions: 'read', target: t('docs.permissions.kinds.contacts') },
  { category: 'peers', actions: 'connect', target: '*' }
])

const bestPractices = computed(() => [
  {
    title: t('docs.permissions.bestPractices.minimal.title'),
    description: t('docs.permissions.bestPractices.minimal.description')
  },
  {
    title: t('docs.permissions.bestPractices.specific.title'),
    description: t('docs.permissions.bestPractices.specific.description')
  },
  {
    title: t('docs.permissions.bestPractices.graceful.title'),
    description: t('docs.permissions.bestPractices.graceful.description')
  }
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
        <span>{{ t('docs.nav.permissions') }}</span>
      </div>
      <h1 class="text-4xl font-bold mb-4">{{ t('docs.permissions.title') }}</h1>
      <p class="text-xl text-muted-foreground">{{ t('docs.permissions.subtitle') }}</p>
    </div>

    <!-- Overview -->
    <DocsSection id="overview" :title="t('docs.permissions.sections.overview.title')" :icon="Shield">
      <p class="text-muted-foreground mb-6">{{ t('docs.permissions.sections.overview.intro') }}</p>

      <div class="grid md:grid-cols-3 gap-4 mb-6">
        <ShadcnCard>
          <ShadcnCardContent class="pt-6 text-center">
            <CheckCircle class="w-8 h-8 text-success mx-auto mb-2" />
            <p class="font-medium">{{ t('docs.permissions.status.granted') }}</p>
            <p class="text-sm text-muted-foreground">{{ t('docs.permissions.status.grantedDesc') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardContent class="pt-6 text-center">
            <XCircle class="w-8 h-8 text-destructive mx-auto mb-2" />
            <p class="font-medium">{{ t('docs.permissions.status.denied') }}</p>
            <p class="text-sm text-muted-foreground">{{ t('docs.permissions.status.deniedDesc') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardContent class="pt-6 text-center">
            <HelpCircle class="w-8 h-8 text-warning mx-auto mb-2" />
            <p class="font-medium">{{ t('docs.permissions.status.ask') }}</p>
            <p class="text-sm text-muted-foreground">{{ t('docs.permissions.status.askDesc') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>

      <DocsCodeBlock :code="code.manifestPermissions" language="json" class="mb-6" />

      <DocsAlert type="info">
        {{ t('docs.permissions.sections.overview.installNote') }}
      </DocsAlert>
    </DocsSection>

    <!-- Permission Types -->
    <DocsSection id="permission-types" :title="t('docs.permissions.sections.types.title')">
      <p class="text-muted-foreground mb-6">{{ t('docs.permissions.sections.types.intro') }}</p>

      <div class="overflow-x-auto mb-4">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b">
              <th class="text-left py-3 px-4 font-medium">{{ t('docs.permissions.sections.types.category') }}</th>
              <th class="text-left py-3 px-4 font-medium">{{ t('docs.permissions.sections.types.actions') }}</th>
              <th class="text-left py-3 px-4 font-medium">{{ t('docs.permissions.sections.types.target') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="kind in kinds" :key="kind.category" class="border-b last:border-0">
              <td class="py-3 px-4"><code class="text-primary">{{ kind.category }}</code></td>
              <td class="py-3 px-4 text-muted-foreground font-mono text-xs">{{ kind.actions }}</td>
              <td class="py-3 px-4 text-muted-foreground">{{ kind.target }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <DocsAlert type="info" class="mb-8">
        {{ t('docs.permissions.sections.types.note') }}
      </DocsAlert>

      <!-- Database Permissions -->
      <div id="database-permissions" class="mb-8">
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <Database class="w-5 h-5 text-primary" />
          {{ t('docs.permissions.sections.database.title') }}
        </h3>
        <p class="text-muted-foreground mb-4">{{ t('docs.permissions.sections.database.intro') }}</p>

        <DocsAlert type="info" class="mb-4">
          {{ t('docs.permissions.sections.database.ownTablesNote') }}
        </DocsAlert>

        <DocsCodeBlock :code="code.databasePermissions" language="javascript" class="mb-6" />

        <h4 class="font-medium mb-3">{{ t('docs.permissions.sections.database.accessTitle') }}</h4>
        <DocsCodeBlock :code="code.databaseAccess" language="typescript" />
      </div>

      <!-- Filesystem Permissions -->
      <div id="filesystem-permissions" class="mb-8">
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <FolderOpen class="w-5 h-5 text-primary" />
          {{ t('docs.permissions.sections.filesystem.title') }}
        </h3>
        <p class="text-muted-foreground mb-4">{{ t('docs.permissions.sections.filesystem.intro') }}</p>
        <DocsCodeBlock :code="code.filesystemPermissions" language="javascript" />

        <DocsAlert type="info" class="mt-4">
          {{ t('docs.permissions.sections.filesystem.note') }}
        </DocsAlert>
      </div>

      <!-- HTTP Permissions -->
      <div id="http-permissions">
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <Globe class="w-5 h-5 text-primary" />
          {{ t('docs.permissions.sections.http.title') }}
        </h3>
        <p class="text-muted-foreground mb-4">{{ t('docs.permissions.sections.http.intro') }}</p>
        <DocsCodeBlock :code="code.httpPermissions" language="javascript" />

        <div class="mt-4 p-4 bg-muted rounded-lg">
          <h4 class="font-medium mb-2">{{ t('docs.permissions.sections.http.patterns') }}</h4>
          <ul class="text-sm text-muted-foreground space-y-1">
            <li><code class="text-primary">*</code> - {{ t('docs.permissions.sections.http.patternPrefix') }}</li>
            <li><code class="text-primary">*.</code> - {{ t('docs.permissions.sections.http.patternSubdomains') }}</li>
            <li>{{ t('docs.permissions.sections.http.patternPort') }}</li>
            <li>{{ t('docs.permissions.sections.http.patternLocal') }}</li>
          </ul>
        </div>
      </div>
    </DocsSection>

    <!-- Checking Permissions -->
    <DocsSection id="checking-permissions" :title="t('docs.permissions.sections.checking.title')" :icon="CheckCircle">
      <p class="text-muted-foreground mb-6">{{ t('docs.permissions.sections.checking.intro') }}</p>
      <DocsCodeBlock path="/extensions/permissions-check" />
    </DocsSection>

    <!-- Runtime requests -->
    <DocsSection id="requesting-permissions" :title="t('docs.permissions.sections.requesting.title')" :icon="HelpCircle">
      <p class="text-muted-foreground mb-4">{{ t('docs.permissions.sections.requesting.intro') }}</p>
      <ul class="list-disc ml-6 space-y-2 text-sm text-muted-foreground">
        <li>{{ t('docs.permissions.sections.requesting.prompt') }}</li>
        <li>{{ t('docs.permissions.sections.requesting.retry') }}</li>
        <li>{{ t('docs.permissions.sections.requesting.denied') }}</li>
        <li>{{ t('docs.permissions.sections.requesting.settings') }}</li>
      </ul>
    </DocsSection>

    <!-- Best Practices -->
    <DocsSection id="best-practices" :title="t('docs.permissions.sections.bestPractices.title')" :icon="Shield">
      <div class="space-y-4">
        <ShadcnCard v-for="(practice, index) in bestPractices" :key="index">
          <ShadcnCardContent class="pt-6">
            <h4 class="font-medium mb-2">{{ practice.title }}</h4>
            <p class="text-sm text-muted-foreground">{{ practice.description }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>

      <DocsAlert type="warning" class="mt-6">
        {{ t('docs.permissions.sections.bestPractices.warning') }}
      </DocsAlert>
    </DocsSection>

    <!-- Navigation -->
    <div class="flex justify-between pt-8 border-t mt-12">
      <NuxtLinkLocale to="/docs/extensions/manifest" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>&larr;</span>
        <span>{{ t('docs.nav.manifest') }}</span>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/docs/extensions/database" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>{{ t('docs.nav.database') }}</span>
        <span>&rarr;</span>
      </NuxtLinkLocale>
    </div>
  </div>
</template>
