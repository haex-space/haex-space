<script setup lang="ts">
import { Database, HardDrive, Table, Puzzle, Zap, ChevronRight } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useI18n()

useSeoMeta({
  title: () => `${t('docs.dbSchema.title')} - haex.space`,
  description: () => t('docs.dbSchema.subtitle'),
})

const tableOfContents = useState<Array<{ id: string; title: string; level?: number }>>('docs-toc')
tableOfContents.value = [
  { id: 'overview', title: t('docs.dbSchema.toc.overview'), level: 2 },
  { id: 'crdt-columns', title: t('docs.dbSchema.toc.crdtColumns'), level: 2 },
  { id: 'core-tables', title: t('docs.dbSchema.toc.coreTables'), level: 2 },
  { id: 'crdt-infrastructure', title: t('docs.dbSchema.toc.crdtInfra'), level: 2 },
  { id: 'device-local', title: t('docs.dbSchema.toc.deviceLocal'), level: 2 },
  { id: 'extension-tables', title: t('docs.dbSchema.toc.extensionTables'), level: 2 },
  { id: 'triggers', title: t('docs.dbSchema.toc.triggers'), level: 2 },
]

const coreTables = computed(() => [
  { name: 'known_devices', description: t('docs.dbSchema.tables.knownDevices') },
  { name: 'preferences', description: t('docs.dbSchema.tables.preferences') },
  { name: 'vault_identity', description: t('docs.dbSchema.tables.identity') },
  { name: 'device_lists', description: t('docs.dbSchema.tables.deviceLists') },
  { name: 'vault_key_generations, vault_key_envelopes', description: t('docs.dbSchema.tables.keys') },
  { name: 'extensions, extension_bundles, extension_bundle_files, extension_blobs', description: t('docs.dbSchema.tables.extensions') },
  { name: 'extension_migrations', description: t('docs.dbSchema.tables.migrations') },
  { name: 'extension_permissions', description: t('docs.dbSchema.tables.permissions') },
  { name: 'haex_passwords_*, haex_contacts_*, chat_*, …', description: t('docs.dbSchema.tables.apps') },
])

const crdtTables = computed(() => [
  { name: 'haex_crdt_configs_no_sync', description: t('docs.dbSchema.crdtTables.configs'), synced: false },
  { name: 'haex_crdt_dirty_tables_no_sync', description: t('docs.dbSchema.crdtTables.dirtyTables'), synced: false },
  { name: 'haex_crdt_migrations_no_sync', description: t('docs.dbSchema.crdtTables.crdtMigrations'), synced: false },
  { name: 'haex_app_migrations_no_sync', description: t('docs.dbSchema.crdtTables.appMigrations'), synced: false },
  { name: 'haex_crdt_origin_progress_no_sync', description: t('docs.dbSchema.crdtTables.originProgress'), synced: false },
  { name: 'haex_crdt_held_groups_no_sync, haex_crdt_held_rows_no_sync', description: t('docs.dbSchema.crdtTables.held'), synced: false },
  { name: 'haex_crdt_resend_no_sync', description: t('docs.dbSchema.crdtTables.resend'), synced: false },
  { name: 'haex_deleted_rows', description: t('docs.dbSchema.crdtTables.deletedRows'), synced: true },
  { name: 'haex_conflicts', description: t('docs.dbSchema.crdtTables.conflicts'), synced: true },
])

const deviceTables = computed(() => [
  { name: 'vault_identity_secret_no_sync', description: t('docs.dbSchema.deviceTables.identitySecret') },
  { name: 'device_keys_no_sync', description: t('docs.dbSchema.deviceTables.deviceKeys') },
  { name: 'vault_content_keys_no_sync', description: t('docs.dbSchema.deviceTables.contentKeys') },
  { name: 'device_presence_no_sync', description: t('docs.dbSchema.deviceTables.presence') },
])

const sqlRules = computed(() => [
  t('docs.dbSchema.sections.extensionTables.rules.own'),
  t('docs.dbSchema.sections.extensionTables.rules.foreign'),
  t('docs.dbSchema.sections.extensionTables.rules.core'),
  t('docs.dbSchema.sections.extensionTables.rules.statements'),
  t('docs.dbSchema.sections.extensionTables.rules.keys'),
  t('docs.dbSchema.sections.extensionTables.rules.schema'),
  t('docs.dbSchema.sections.extensionTables.rules.functions'),
])

// Content paths for code examples
const paths = {
  crdtColumnsSchema: '/architecture/crdt-columns-schema',
  crdtColumnsExample: '/architecture/crdt-columns-example',
  dirtyTablesSchema: '/architecture/dirty-tables-schema',
  deviceScope: '/architecture/device-scope',
  extensionTableNaming: '/architecture/extension-table-naming',
  triggersExample: '/architecture/triggers-example',
}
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
        <span>{{ t('docs.dbSchema.title') }}</span>
      </div>
      <h1 class="text-3xl md:text-4xl font-bold mb-4">{{ t('docs.dbSchema.title') }}</h1>
      <p class="text-lg text-muted-foreground">
        {{ t('docs.dbSchema.subtitle') }}
      </p>
    </div>

    <!-- Overview -->
    <DocsSection id="overview" :title="t('docs.dbSchema.sections.overview.title')" :icon="Database">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.dbSchema.sections.overview.intro') }}
      </p>

      <div class="grid md:grid-cols-2 gap-4">
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base flex items-center gap-2">
              <HardDrive class="w-4 h-4 text-primary" />
              {{ t('docs.dbSchema.sections.overview.local.title') }}
            </ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.dbSchema.sections.overview.local.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base flex items-center gap-2">
              <Table class="w-4 h-4 text-primary" />
              {{ t('docs.dbSchema.sections.overview.migrations.title') }}
            </ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.dbSchema.sections.overview.migrations.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- CRDT Columns -->
    <DocsSection id="crdt-columns" :title="t('docs.dbSchema.sections.crdtColumns.title')" :icon="Table">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.dbSchema.sections.crdtColumns.intro') }}
      </p>

      <DocsCodeBlock :path="paths.crdtColumnsSchema" class="mb-6" />

      <h3 class="font-semibold mb-4">{{ t('docs.dbSchema.sections.crdtColumns.example.title') }}</h3>
      <DocsCodeBlock :path="paths.crdtColumnsExample" />
    </DocsSection>

    <!-- Core Tables -->
    <DocsSection id="core-tables" :title="t('docs.dbSchema.sections.coreTables.title')" :icon="Table">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.dbSchema.sections.coreTables.intro') }}
      </p>

      <ShadcnCard>
        <ShadcnCardContent class="pt-6">
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b">
                  <th class="text-left py-2 pr-4">{{ t('docs.dbSchema.sections.coreTables.table.name') }}</th>
                  <th class="text-left py-2 pl-4">{{ t('docs.dbSchema.sections.coreTables.table.description') }}</th>
                </tr>
              </thead>
              <tbody class="text-muted-foreground">
                <tr v-for="table in coreTables" :key="table.name" class="border-b last:border-0">
                  <td class="py-2 pr-4 font-mono text-primary">{{ table.name }}</td>
                  <td class="py-2 pl-4">{{ table.description }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ShadcnCardContent>
      </ShadcnCard>
    </DocsSection>

    <!-- CRDT Infrastructure -->
    <DocsSection id="crdt-infrastructure" :title="t('docs.dbSchema.sections.crdtInfra.title')" :icon="Database">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.dbSchema.sections.crdtInfra.intro') }}
      </p>

      <ShadcnCard class="mb-6">
        <ShadcnCardContent class="pt-6">
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b">
                  <th class="text-left py-2 pr-4">{{ t('docs.dbSchema.sections.coreTables.table.name') }}</th>
                  <th class="text-left py-2 px-4">{{ t('docs.dbSchema.sections.coreTables.table.description') }}</th>
                  <th class="text-center py-2 pl-4">{{ t('docs.dbSchema.sections.crdtInfra.synced') }}</th>
                </tr>
              </thead>
              <tbody class="text-muted-foreground">
                <tr v-for="table in crdtTables" :key="table.name" class="border-b last:border-0">
                  <td class="py-2 pr-4 font-mono text-primary">{{ table.name }}</td>
                  <td class="py-2 px-4">{{ table.description }}</td>
                  <td class="py-2 pl-4 text-center">
                    <ShadcnBadge v-if="table.synced" variant="default" class="bg-success/10 text-success">{{ t('docs.dbSchema.sections.crdtInfra.syncedYes') }}</ShadcnBadge>
                    <ShadcnBadge v-else variant="secondary">{{ t('docs.dbSchema.sections.crdtInfra.localOnly') }}</ShadcnBadge>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </ShadcnCardContent>
      </ShadcnCard>

      <h3 class="font-semibold mb-4">{{ t('docs.dbSchema.sections.crdtInfra.bookkeeping') }}</h3>
      <DocsCodeBlock :path="paths.dirtyTablesSchema" />
    </DocsSection>

    <!-- Device-local tables -->
    <DocsSection id="device-local" :title="t('docs.dbSchema.sections.deviceLocal.title')" :icon="HardDrive">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.dbSchema.sections.deviceLocal.intro') }}
      </p>

      <ShadcnCard class="mb-6">
        <ShadcnCardContent class="pt-6">
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b">
                  <th class="text-left py-2 pr-4">{{ t('docs.dbSchema.sections.coreTables.table.name') }}</th>
                  <th class="text-left py-2 pl-4">{{ t('docs.dbSchema.sections.coreTables.table.description') }}</th>
                </tr>
              </thead>
              <tbody class="text-muted-foreground">
                <tr v-for="table in deviceTables" :key="table.name" class="border-b last:border-0">
                  <td class="py-2 pr-4 font-mono text-primary">{{ table.name }}</td>
                  <td class="py-2 pl-4">{{ table.description }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ShadcnCardContent>
      </ShadcnCard>

      <DocsAlert type="warning" :title="t('docs.dbSchema.sections.deviceLocal.copy.title')">
        {{ t('docs.dbSchema.sections.deviceLocal.copy.description') }}
      </DocsAlert>

      <h3 class="font-semibold mt-8 mb-4">{{ t('docs.dbSchema.sections.deviceLocal.scope.title') }}</h3>
      <p class="text-muted-foreground mb-4">{{ t('docs.dbSchema.sections.deviceLocal.scope.description') }}</p>
      <DocsCodeBlock :path="paths.deviceScope" />
    </DocsSection>

    <!-- Extension Tables -->
    <DocsSection id="extension-tables" :title="t('docs.dbSchema.sections.extensionTables.title')" :icon="Puzzle">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.dbSchema.sections.extensionTables.intro') }}
      </p>

      <h3 class="font-semibold mb-4">{{ t('docs.dbSchema.sections.extensionTables.naming') }}</h3>
      <DocsCodeBlock :path="paths.extensionTableNaming" class="mb-6" />

      <h3 class="font-semibold mb-4">{{ t('docs.dbSchema.sections.extensionTables.rules.title') }}</h3>
      <ul class="text-sm text-muted-foreground space-y-2 mb-6">
        <li v-for="rule in sqlRules" :key="rule" class="flex items-start gap-2">
          <span class="w-1.5 h-1.5 rounded-full bg-primary/50 mt-2 shrink-0" />
          <span>{{ rule }}</span>
        </li>
      </ul>

      <DocsAlert type="info" :title="t('docs.dbSchema.sections.extensionTables.auto.title')">
        {{ t('docs.dbSchema.sections.extensionTables.auto.description') }}
      </DocsAlert>
    </DocsSection>

    <!-- Triggers -->
    <DocsSection id="triggers" :title="t('docs.dbSchema.sections.triggers.title')" :icon="Zap">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.dbSchema.sections.triggers.intro') }}
      </p>

      <p class="text-sm text-muted-foreground mb-4">
        <strong>{{ t('docs.dbSchema.sections.triggers.naming') }}</strong>
        <code class="text-primary ml-1">z_dirty_{TABLE}_{insert|update|delete}</code>
      </p>

      <h3 class="font-semibold mb-4">{{ t('docs.dbSchema.sections.triggers.example') }}</h3>
      <DocsCodeBlock :path="paths.triggersExample" class="mb-6" />

      <DocsAlert type="info" :title="t('docs.dbSchema.sections.triggers.auto.title')">
        {{ t('docs.dbSchema.sections.triggers.auto.description') }}
      </DocsAlert>
    </DocsSection>

    <!-- Next Links -->
    <div class="flex flex-col sm:flex-row justify-between gap-4 pt-8 border-t mt-12">
      <NuxtLinkLocale to="/docs/architecture/extensions" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>&larr;</span>
        <span>{{ t('docs.extArch.title') }}</span>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/docs/extensions" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>{{ t('docs.nav.buildExtension') }}</span>
        <span>&rarr;</span>
      </NuxtLinkLocale>
    </div>
  </div>
</template>
