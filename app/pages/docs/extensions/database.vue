<script setup lang="ts">
import { Database, Table, GitBranch, Code, Layers, RefreshCw } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useI18n()

useSeoMeta({
  title: () => `${t('docs.database.title')} - haex.space`,
  description: () => t('docs.database.subtitle'),
})

// Set table of contents
const tableOfContents = useState('docs-toc')
tableOfContents.value = [
  { id: 'overview', title: t('docs.database.toc.overview'), level: 2 },
  { id: 'table-naming', title: t('docs.database.toc.tableNaming'), level: 2 },
  { id: 'migrations', title: t('docs.database.toc.migrations'), level: 2 },
  { id: 'queries', title: t('docs.database.toc.queries'), level: 2 },
  { id: 'crdt-sync', title: t('docs.database.toc.crdtSync'), level: 2 },
  { id: 'no-sync-tables', title: t('docs.database.toc.noSyncTables'), level: 2 },
  { id: 'drizzle-orm', title: t('docs.database.toc.drizzleOrm'), level: 2 },
]

const code = {
  tableNaming: `const table = client.getTableName('notes')
// '"b4401f13f65e576b8a30ff9fd83df82a8bb707e1994d40c99996fe88603cefca__my-extension__notes"'

// In a schema file, without a client:
import { getTableName } from '@haex-space/vault-sdk'
const name = getTableName(manifest.publicKey, pkg.name, 'notes')`,

  noSyncTable: `// Drizzle schema: the suffix _no_sync keeps the table on this device
export const imageCache = sqliteTable(tableName('image_cache_no_sync'), {
  id: text('id').primaryKey(),
  imageUrl: text('image_url').notNull(),
  cachedAt: integer('cached_at').notNull(),
})`,

  drizzleQueries: `import { eq, like, desc } from 'drizzle-orm'
import { notes } from './database/schema'

const all = await db.select().from(notes).orderBy(desc(notes.updatedAt))

const matches = await db.select().from(notes).where(like(notes.title, '%todo%'))

await db.insert(notes).values({
  id: crypto.randomUUID(),
  title: 'Groceries',
  updatedAt: Date.now(),
})

await db.update(notes).set({ title: 'Renamed' }).where(eq(notes.id, noteId))

await db.delete(notes).where(eq(notes.id, noteId))`
}

const features = computed(() => [
  { icon: Table, key: 'sqlite' },
  { icon: Layers, key: 'namespaced' },
  { icon: GitBranch, key: 'migrations' },
  { icon: RefreshCw, key: 'crdt' }
].map(({ icon, key }) => ({
  icon,
  title: t(`docs.database.features.${key}.title`),
  description: t(`docs.database.features.${key}.description`)
})))

const namingRules = ['extensionName', 'tableName', 'separator', 'quoting']
const migrationRules = ['allowed', 'forbidden', 'keys', 'indexes', 'editing']
const queryRules = ['statements', 'tables', 'syncColumns', 'writes', 'limits']
const syncColumns = [
  { name: 'haex_hlc_no_sync', key: 'hlc' },
  { name: 'haex_column_hlcs_no_sync', key: 'hlcs' },
  { name: 'haex_column_sigs_no_sync', key: 'sigs' }
]
const noSyncExamples = [
  { name: 'notes', synced: true, key: 'syncedData' },
  { name: 'settings', synced: true, key: 'userPrefs' },
  { name: 'cache_no_sync', synced: false, key: 'cacheData' },
  { name: 'session_no_sync', synced: false, key: 'sessionData' }
]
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
        <span>{{ t('docs.nav.database') }}</span>
      </div>
      <h1 class="text-4xl font-bold mb-4">{{ t('docs.database.title') }}</h1>
      <p class="text-xl text-muted-foreground">{{ t('docs.database.subtitle') }}</p>
    </div>

    <!-- Overview -->
    <DocsSection id="overview" :title="t('docs.database.sections.overview.title')" :icon="Database">
      <p class="text-muted-foreground mb-6">{{ t('docs.database.sections.overview.intro') }}</p>

      <DocsAlert type="info" class="mb-6">
        {{ t('docs.database.sections.overview.ownTablesNote') }}
      </DocsAlert>

      <DocsAlert type="warning" class="mb-6">
        {{ t('docs.database.sections.overview.systemTablesNote') }}
      </DocsAlert>

      <DocsFeatureGrid :features="features" />
    </DocsSection>

    <!-- Table Naming -->
    <DocsSection id="table-naming" :title="t('docs.database.sections.tableNaming.title')" :icon="Table">
      <p class="text-muted-foreground mb-4">{{ t('docs.database.sections.tableNaming.intro') }}</p>

      <div class="bg-muted rounded-lg p-4 mb-6">
        <code class="text-sm">publicKey__extensionName__tableName</code>
      </div>

      <p class="text-muted-foreground mb-4">{{ t('docs.database.sections.tableNaming.helper') }}</p>
      <DocsCodeBlock :code="code.tableNaming" language="typescript" class="mb-6" />

      <ul class="list-disc ml-6 space-y-2 text-sm text-muted-foreground">
        <li v-for="rule in namingRules" :key="rule">{{ t(`docs.database.sections.tableNaming.rules.${rule}`) }}</li>
      </ul>
    </DocsSection>

    <!-- Migrations -->
    <DocsSection id="migrations" :title="t('docs.database.sections.migrations.title')" :icon="GitBranch">
      <p class="text-muted-foreground mb-6">{{ t('docs.database.sections.migrations.intro') }}</p>
      <DocsCodeBlock path="/extensions/migrations" class="mb-6" />

      <ul class="list-disc ml-6 space-y-2 text-sm text-muted-foreground mb-6">
        <li v-for="rule in migrationRules" :key="rule">{{ t(`docs.database.sections.migrations.rules.${rule}`) }}</li>
      </ul>

      <DocsAlert type="warning">
        {{ t('docs.database.sections.migrations.warning') }}
      </DocsAlert>
    </DocsSection>

    <!-- Queries -->
    <DocsSection id="queries" :title="t('docs.database.sections.queries.title')" :icon="Code">
      <p class="text-muted-foreground mb-6">{{ t('docs.database.sections.queries.intro') }}</p>
      <DocsCodeBlock path="/extensions/database-queries" class="mb-6" />

      <h3 class="font-semibold mb-3">{{ t('docs.database.sections.queries.rulesTitle') }}</h3>
      <ul class="list-disc ml-6 space-y-2 text-sm text-muted-foreground">
        <li v-for="rule in queryRules" :key="rule">{{ t(`docs.database.sections.queries.rules.${rule}`) }}</li>
      </ul>
    </DocsSection>

    <!-- CRDT Sync -->
    <DocsSection id="crdt-sync" :title="t('docs.database.sections.crdtSync.title')" :icon="RefreshCw">
      <p class="text-muted-foreground mb-6">{{ t('docs.database.sections.crdtSync.intro') }}</p>

      <div class="overflow-x-auto mb-6">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b">
              <th class="text-left py-3 px-4 font-medium">{{ t('docs.database.sections.crdtSync.column') }}</th>
              <th class="text-left py-3 px-4 font-medium">{{ t('docs.database.sections.crdtSync.purpose') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="column in syncColumns" :key="column.name" class="border-b last:border-0">
              <td class="py-3 px-4"><code class="text-primary">{{ column.name }}</code></td>
              <td class="py-3 px-4 text-muted-foreground">{{ t(`docs.database.sections.crdtSync.${column.key}Desc`) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <DocsAlert type="info" class="mb-6">
        {{ t('docs.database.sections.crdtSync.deletesNote') }}
      </DocsAlert>

      <DocsAlert type="warning">
        {{ t('docs.database.sections.crdtSync.warning') }}
      </DocsAlert>
    </DocsSection>

    <!-- No-Sync Tables -->
    <DocsSection id="no-sync-tables" :title="t('docs.database.sections.noSyncTables.title')" :icon="Table">
      <p class="text-muted-foreground mb-6">{{ t('docs.database.sections.noSyncTables.intro') }}</p>

      <DocsCodeBlock :code="code.noSyncTable" language="typescript" class="mb-6" />

      <div class="overflow-x-auto mb-6">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b">
              <th class="text-left py-3 px-4 font-medium">{{ t('docs.database.sections.noSyncTables.tableName') }}</th>
              <th class="text-left py-3 px-4 font-medium">{{ t('docs.database.sections.noSyncTables.synced') }}</th>
              <th class="text-left py-3 px-4 font-medium">{{ t('docs.database.sections.noSyncTables.useCase') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="example in noSyncExamples" :key="example.name" class="border-b last:border-0">
              <td class="py-3 px-4"><code class="text-primary">{{ example.name }}</code></td>
              <td class="py-3 px-4" :class="example.synced ? 'text-success' : 'text-destructive'">{{ example.synced ? '✓' : '✗' }}</td>
              <td class="py-3 px-4 text-muted-foreground">{{ t(`docs.database.sections.noSyncTables.${example.key}`) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <DocsAlert type="info">
        {{ t('docs.database.sections.noSyncTables.tip') }}
      </DocsAlert>
    </DocsSection>

    <!-- Drizzle ORM -->
    <DocsSection id="drizzle-orm" :title="t('docs.database.sections.drizzleOrm.title')" :icon="Layers">
      <p class="text-muted-foreground mb-6">{{ t('docs.database.sections.drizzleOrm.intro') }}</p>

      <h3 class="font-semibold mb-3">{{ t('docs.database.sections.drizzleOrm.setup') }}</h3>
      <DocsCodeBlock path="/extensions/drizzle-setup" class="mb-6" />

      <h3 class="font-semibold mb-3">{{ t('docs.database.sections.drizzleOrm.queries') }}</h3>
      <DocsCodeBlock :code="code.drizzleQueries" language="typescript" />
    </DocsSection>

    <!-- Navigation -->
    <div class="flex justify-between pt-8 border-t mt-12">
      <NuxtLinkLocale to="/docs/extensions/permissions" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>&larr;</span>
        <span>{{ t('docs.nav.permissions') }}</span>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/docs/extensions/publishing" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>{{ t('docs.nav.publishing') }}</span>
        <span>&rarr;</span>
      </NuxtLinkLocale>
    </div>
  </div>
</template>
