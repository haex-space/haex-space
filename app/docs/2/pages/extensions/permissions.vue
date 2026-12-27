<script setup lang="ts">
import { Shield, Database, FolderOpen, Globe, Terminal, CheckCircle, XCircle, HelpCircle } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useDocs()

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
      { "target": "MCowBQYDK2Vw...__password-manager__credentials", "operation": "read" },
      { "target": "MCowBQYDK2Vw...__password-manager__categories", "operation": "readWrite" }
    ],
    "filesystem": [
      { "target": "/exports/**", "operation": "readWrite" }
    ],
    "http": [
      { "target": "https://api.example.com/**" }
    ],
    "shell": null
  }
}`,

  databasePermissions: `// Access another extension's table.
// Format: {publicKey}__{extensionName}__{tableName}
{ "target": "MCowBQYDK2Vw...__password-manager__credentials", "operation": "read" }

// Read + write on another extension's table:
{ "target": "MCowBQYDK2Vw...__password-manager__categories", "operation": "readWrite" }

// Allowed manifest operations for database:
//   "read" | "readWrite" | "create" | "delete" | "alterDrop"
//
// The SDK's permission check API uses a simplified pair:
//   "read" | "write"
// where "write" subsumes readWrite/create/delete/alterDrop.`,

  databaseAccess: `import { useHaexVaultSdk } from '@haex-space/vault-sdk/vue'

const { client } = useHaexVaultSdk()

// Access another extension's table using getDependencyTableName
const depTable = client.getDependencyTableName(
  'MCowBQYDK2VwAyEA7x8Z9Kq3mN2pL5tR8vW4yB6cE1fH3gJ9kM7nP0qS2uV',
  'password-manager',
  'credentials'
)

// Query the dependency table (requires the permission entry shown above)
const credentials = await client.query(\`SELECT * FROM \${depTable}\`)`,

  filesystemPermissions: `// Filesystem manifest operations: "read" | "readWrite"

// Read text files anywhere
{ "target": "**/*.txt", "operation": "read" }

// Read and write in a specific directory
{ "target": "/exports/**", "operation": "readWrite" }

// Full access to JSON files in documents
{ "target": "/documents/*.json", "operation": "readWrite" }`,

  httpPermissions: `// HTTP permissions are URL-based only.
// The runtime check (PermissionManager::check_web_permission) only
// matches the URL / domain - HTTP methods are NOT enforced today.

// Allow all requests to a specific API
{ "target": "https://api.example.com/**" }

// Specific path pattern
{ "target": "https://api.github.com/users/*/repos" }

// Bare domain target (matches the host)
{ "target": "api.example.com" }`,

  checkPermission: `import { useHaexVaultSdk } from '@haex-space/vault-sdk/vue'

const { client } = useHaexVaultSdk()

// Check database permission ("read" | "write" only at the SDK boundary)
const canReadUsers  = await client.permissions.checkDatabaseAsync(usersTable, 'read')
const canWriteUsers = await client.permissions.checkDatabaseAsync(usersTable, 'write')

// Check filesystem permission
const canReadExports = await client.permissions.checkFilesystemAsync('/exports/data.json', 'read')

// Check HTTP permission (URL must match a manifest http target)
const canFetchApi = await client.permissions.checkWebAsync('https://api.example.com/data')

if (canWriteUsers) {
  await client.database.insert(usersTable, { name: 'John', email: 'john@example.com' })
} else {
  console.warn('No write permission for users table')
}`,

  requestPermission: `import { useHaexVaultSdk } from '@haex-space/vault-sdk/vue'

const { client } = useHaexVaultSdk()

// Request a database permission at runtime (prompts the user)
const response = await client.requestDatabasePermission({
  resource: usersTable,
  operation: 'write',
  reason: 'Required to save your profile changes',
})

if (response.status === 'granted') {
  await client.database.insert(usersTable, userData)
} else if (response.status === 'denied') {
  showError('Permission denied. Cannot save data.')
}`,

  permissionStatus: `// Permission status values (manifest + runtime)
type PermissionStatus = 'granted' | 'denied' | 'ask'

interface PermissionResponse {
  status: PermissionStatus
}`
}

const permissionTypes = computed(() => [
  {
    icon: Database,
    name: t('docs.permissions.types.database.name'),
    description: t('docs.permissions.types.database.description'),
    operations: ['read', 'readWrite', 'create', 'delete', 'alterDrop']
  },
  {
    icon: FolderOpen,
    name: t('docs.permissions.types.filesystem.name'),
    description: t('docs.permissions.types.filesystem.description'),
    operations: ['read', 'readWrite']
  },
  {
    icon: Globe,
    name: t('docs.permissions.types.http.name'),
    description: t('docs.permissions.types.http.description'),
    operations: ['(URL pattern only)']
  },
  {
    icon: Terminal,
    name: t('docs.permissions.types.shell.name'),
    description: t('docs.permissions.types.shell.description'),
    operations: ['execute']
  }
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
    title: t('docs.permissions.bestPractices.explain.title'),
    description: t('docs.permissions.bestPractices.explain.description')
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
        <DocsLink to="/docs" class="hover:text-foreground">{{ t('docs.title') }}</DocsLink>
        <span>/</span>
        <DocsLink to="/docs/extensions" class="hover:text-foreground">{{ t('docs.nav.extensions') }}</DocsLink>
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

      <DocsCodeBlock :code="code.manifestPermissions" language="json" />
    </DocsSection>

    <!-- Permission Types -->
    <DocsSection id="permission-types" :title="t('docs.permissions.sections.types.title')">
      <div class="grid md:grid-cols-2 gap-4 mb-8">
        <ShadcnCard v-for="type in permissionTypes" :key="type.name">
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base flex items-center gap-2">
              <component :is="type.icon" class="w-4 h-4 text-primary" />
              {{ type.name }}
            </ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground mb-2">{{ type.description }}</p>
            <div class="flex gap-2">
              <ShadcnBadge v-for="op in type.operations" :key="op" variant="secondary" class="text-xs">
                {{ op }}
              </ShadcnBadge>
            </div>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>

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
            <li><code class="text-primary">**</code> - {{ t('docs.permissions.sections.http.patternMultiple') }}</li>
            <li><code class="text-primary">*</code> - {{ t('docs.permissions.sections.http.patternSingle') }}</li>
          </ul>
        </div>
      </div>
    </DocsSection>

    <!-- Checking Permissions -->
    <DocsSection id="checking-permissions" :title="t('docs.permissions.sections.checking.title')" :icon="CheckCircle">
      <p class="text-muted-foreground mb-6">{{ t('docs.permissions.sections.checking.intro') }}</p>
      <DocsCodeBlock :code="code.checkPermission" language="typescript" />
    </DocsSection>

    <!-- Requesting Permissions -->
    <DocsSection id="requesting-permissions" :title="t('docs.permissions.sections.requesting.title')" :icon="HelpCircle">
      <p class="text-muted-foreground mb-6">{{ t('docs.permissions.sections.requesting.intro') }}</p>
      <DocsCodeBlock :code="code.requestPermission" language="typescript" class="mb-6" />

      <h4 class="font-medium mb-3">{{ t('docs.permissions.sections.requesting.statusTitle') }}</h4>
      <DocsCodeBlock :code="code.permissionStatus" language="typescript" />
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
      <DocsLink to="/docs/extensions/manifest" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>&larr;</span>
        <span>{{ t('docs.nav.manifest') }}</span>
      </DocsLink>
      <DocsLink to="/docs/extensions/database" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>{{ t('docs.nav.database') }}</span>
        <span>&rarr;</span>
      </DocsLink>
    </div>
  </div>
</template>
