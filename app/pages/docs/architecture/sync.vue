<script setup lang="ts">
import { RefreshCw, Database, Clock, Zap, Shield, Smartphone, Link2, Radio, WifiOff, FolderSync, ChevronRight } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useI18n()

useSeoMeta({
  title: () => `${t('docs.sync.title')} - haex.space`,
  description: () => t('docs.sync.subtitle'),
})

const tableOfContents = useState<Array<{ id: string; title: string; level?: number }>>('docs-toc')
tableOfContents.value = [
  { id: 'overview', title: t('docs.sync.toc.overview'), level: 2 },
  { id: 'devices', title: t('docs.sync.toc.devices'), level: 2 },
  { id: 'linking', title: t('docs.sync.toc.linking'), level: 2 },
  { id: 'crdt-basics', title: t('docs.sync.toc.crdtBasics'), level: 2 },
  { id: 'hlc', title: t('docs.sync.toc.hlc'), level: 3 },
  { id: 'column-level', title: t('docs.sync.toc.columnLevel'), level: 3 },
  { id: 'sync-flow', title: t('docs.sync.toc.syncFlow'), level: 2 },
  { id: 'soft-delete', title: t('docs.sync.toc.softDelete'), level: 2 },
  { id: 'discovery', title: t('docs.sync.toc.discovery'), level: 2 },
  { id: 'offline', title: t('docs.sync.toc.offline'), level: 2 },
  { id: 'scope', title: t('docs.sync.toc.scope'), level: 2 },
]

// Content paths for code examples
const paths = {
  hlcFormat: '/architecture/hlc-format',
  columnHlcJson: '/architecture/column-hlc-json',
  conflictExample: '/architecture/conflict-example',
  softDelete: '/architecture/soft-delete',
}

const featureCards = computed(() => [
  { icon: WifiOff, title: t('docs.sync.sections.overview.features.offline.title'), description: t('docs.sync.sections.overview.features.offline.description') },
  { icon: Zap, title: t('docs.sync.sections.overview.features.direct.title'), description: t('docs.sync.sections.overview.features.direct.description') },
  { icon: Shield, title: t('docs.sync.sections.overview.features.secure.title'), description: t('docs.sync.sections.overview.features.secure.description') },
])

const deviceCards = computed(() => [
  { title: t('docs.sync.sections.devices.main.title'), description: t('docs.sync.sections.devices.main.description') },
  { title: t('docs.sync.sections.devices.linked.title'), description: t('docs.sync.sections.devices.linked.description') },
  { title: t('docs.sync.sections.devices.list.title'), description: t('docs.sync.sections.devices.list.description') },
])

const linkingSteps = computed(() => [
  { title: t('docs.sync.sections.linking.steps.step1.title'), description: t('docs.sync.sections.linking.steps.step1.description') },
  { title: t('docs.sync.sections.linking.steps.step2.title'), description: t('docs.sync.sections.linking.steps.step2.description') },
  { title: t('docs.sync.sections.linking.steps.step3.title'), description: t('docs.sync.sections.linking.steps.step3.description') },
  { title: t('docs.sync.sections.linking.steps.step4.title'), description: t('docs.sync.sections.linking.steps.step4.description') },
])

const offlineCards = computed(() => [
  { icon: Database, title: t('docs.sync.sections.offline.local.title'), description: t('docs.sync.sections.offline.local.description') },
  { icon: Clock, title: t('docs.sync.sections.offline.noMailbox.title'), description: t('docs.sync.sections.offline.noMailbox.description') },
  { icon: Smartphone, title: t('docs.sync.sections.offline.android.title'), description: t('docs.sync.sections.offline.android.description') },
  { icon: RefreshCw, title: t('docs.sync.sections.offline.versions.title'), description: t('docs.sync.sections.offline.versions.description') },
])

const syncFlowDiagram = computed(() => `flowchart LR
    A["<b>${t('docs.sync.flowDiagram.write.title')}</b><br>${t('docs.sync.flowDiagram.write.detail')}"]
    --> B["<b>${t('docs.sync.flowDiagram.record.title')}</b><br>${t('docs.sync.flowDiagram.record.detail')}"]
    --> C["<b>${t('docs.sync.flowDiagram.announce.title')}</b><br>${t('docs.sync.flowDiagram.announce.detail')}"]
    --> D["<b>${t('docs.sync.flowDiagram.pull.title')}</b><br>${t('docs.sync.flowDiagram.pull.detail')}"]
    --> E["<b>${t('docs.sync.flowDiagram.apply.title')}</b><br>${t('docs.sync.flowDiagram.apply.detail')}"]
    --> F["<b>${t('docs.sync.flowDiagram.update')}</b>"]`)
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
        <span>{{ t('docs.sync.title') }}</span>
      </div>
      <h1 class="text-3xl md:text-4xl font-bold mb-4">{{ t('docs.sync.title') }}</h1>
      <p class="text-lg text-muted-foreground">
        {{ t('docs.sync.subtitle') }}
      </p>
    </div>

    <!-- Overview -->
    <DocsSection id="overview" :title="t('docs.sync.sections.overview.title')" :icon="RefreshCw">
      <p class="text-muted-foreground leading-relaxed mb-6">
        {{ t('docs.sync.sections.overview.intro') }}
      </p>

      <div class="grid md:grid-cols-3 gap-4">
        <ShadcnCard v-for="card in featureCards" :key="card.title">
          <ShadcnCardContent class="pt-6 text-center">
            <component :is="card.icon" class="w-8 h-8 text-primary mx-auto mb-2" />
            <h4 class="font-medium">{{ card.title }}</h4>
            <p class="text-sm text-muted-foreground">{{ card.description }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Devices -->
    <DocsSection id="devices" :title="t('docs.sync.sections.devices.title')" :icon="Smartphone">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sync.sections.devices.intro') }}
      </p>

      <div class="space-y-4">
        <ShadcnCard v-for="card in deviceCards" :key="card.title">
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ card.title }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ card.description }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Linking -->
    <DocsSection id="linking" :title="t('docs.sync.sections.linking.title')" :icon="Link2">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sync.sections.linking.intro') }}
      </p>

      <div class="space-y-6 mb-6">
        <DocsStep v-for="(step, index) in linkingSteps" :key="index" :number="index + 1" :title="step.title">
          <p class="text-sm text-muted-foreground">{{ step.description }}</p>
        </DocsStep>
      </div>

      <DocsAlert type="info" :title="t('docs.sync.sections.linking.note.title')">
        {{ t('docs.sync.sections.linking.note.description') }}
      </DocsAlert>
    </DocsSection>

    <!-- CRDT Basics -->
    <DocsSection id="crdt-basics" :title="t('docs.sync.sections.crdtBasics.title')" :icon="Database">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sync.sections.crdtBasics.intro') }}
      </p>

      <DocsAlert type="info" :title="t('docs.sync.sections.crdtBasics.lww.title')">
        {{ t('docs.sync.sections.crdtBasics.lww.description') }}
      </DocsAlert>

      <p class="text-muted-foreground mt-6">
        {{ t('docs.sync.sections.crdtBasics.columns') }}
      </p>

      <!-- Hybrid Logical Clocks -->
      <h3 id="hlc" class="font-semibold mt-10 mb-4 scroll-mt-20 flex items-center gap-2">
        <Clock class="w-5 h-5 text-primary" />
        {{ t('docs.sync.sections.hlc.title') }}
      </h3>
      <p class="text-muted-foreground mb-4">{{ t('docs.sync.sections.hlc.intro') }}</p>
      <DocsCodeBlock :path="paths.hlcFormat" class="mb-6" />

      <p class="text-sm font-medium mb-2">{{ t('docs.sync.sections.hlc.benefits') }}</p>
      <ul class="text-sm text-muted-foreground space-y-2">
        <li class="flex items-start gap-2">
          <span class="w-1.5 h-1.5 rounded-full bg-primary/50 mt-2" />
          <span>{{ t('docs.sync.sections.hlc.benefit1') }}</span>
        </li>
        <li class="flex items-start gap-2">
          <span class="w-1.5 h-1.5 rounded-full bg-primary/50 mt-2" />
          <span>{{ t('docs.sync.sections.hlc.benefit2') }}</span>
        </li>
        <li class="flex items-start gap-2">
          <span class="w-1.5 h-1.5 rounded-full bg-primary/50 mt-2" />
          <span>{{ t('docs.sync.sections.hlc.benefit3') }}</span>
        </li>
      </ul>

      <!-- Column-Level -->
      <h3 id="column-level" class="font-semibold mt-10 mb-4 scroll-mt-20">{{ t('docs.sync.sections.columnLevel.title') }}</h3>
      <p class="text-muted-foreground mb-6">{{ t('docs.sync.sections.columnLevel.intro') }}</p>

      <ShadcnCard class="mb-6">
        <ShadcnCardHeader class="pb-2">
          <ShadcnCardTitle class="text-base">{{ t('docs.sync.sections.columnLevel.example.title') }}</ShadcnCardTitle>
        </ShadcnCardHeader>
        <ShadcnCardContent>
          <DocsCodeBlock :path="paths.conflictExample" />
        </ShadcnCardContent>
      </ShadcnCard>

      <div class="space-y-4 mb-6">
        <DocsAlert type="info" :title="t('docs.sync.sections.columnLevel.important.title')">
          {{ t('docs.sync.sections.columnLevel.important.description') }}
        </DocsAlert>

        <DocsAlert type="warning" :title="t('docs.sync.sections.columnLevel.pkWarning.title')">
          {{ t('docs.sync.sections.columnLevel.pkWarning.description') }}
        </DocsAlert>
      </div>

      <h4 class="font-semibold mb-4">{{ t('docs.sync.sections.columnLevel.hlcJson.title') }}</h4>
      <DocsCodeBlock :path="paths.columnHlcJson" />
    </DocsSection>

    <!-- Sync Flow -->
    <DocsSection id="sync-flow" :title="t('docs.sync.sections.syncFlow.title')" :icon="Zap">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sync.sections.syncFlow.intro') }}
      </p>

      <ShadcnCard class="mb-6">
        <ShadcnCardContent class="pt-6">
          <MermaidDiagram :diagram="syncFlowDiagram" />
        </ShadcnCardContent>
      </ShadcnCard>

      <div class="space-y-4">
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.sync.sections.syncFlow.cursors.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.sync.sections.syncFlow.cursors.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.sync.sections.syncFlow.apply.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.sync.sections.syncFlow.apply.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Deletes -->
    <DocsSection id="soft-delete" :title="t('docs.sync.sections.softDelete.title')" :icon="Database">
      <p class="text-muted-foreground mb-4">
        {{ t('docs.sync.sections.softDelete.intro') }}
      </p>
      <DocsCodeBlock :path="paths.softDelete" class="mb-6" />
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sync.sections.softDelete.why') }}
      </p>
      <DocsAlert type="info" :title="t('docs.sync.sections.softDelete.resync.title')">
        {{ t('docs.sync.sections.softDelete.resync.description') }}
      </DocsAlert>
    </DocsSection>

    <!-- Discovery -->
    <DocsSection id="discovery" :title="t('docs.sync.sections.discovery.title')" :icon="Radio">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sync.sections.discovery.intro') }}
      </p>

      <DocsFlowDiagram diagram="connect" />

      <div class="space-y-4">
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.sync.sections.discovery.nostr.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.sync.sections.discovery.nostr.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.sync.sections.discovery.nostrSees.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.sync.sections.discovery.nostrSees.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.sync.sections.discovery.iroh.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.sync.sections.discovery.iroh.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Offline -->
    <DocsSection id="offline" :title="t('docs.sync.sections.offline.title')" :icon="WifiOff">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sync.sections.offline.intro') }}
      </p>

      <div class="grid md:grid-cols-2 gap-4">
        <ShadcnCard v-for="card in offlineCards" :key="card.title">
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base flex items-center gap-2">
              <component :is="card.icon" class="w-4 h-4 text-primary" />
              {{ card.title }}
            </ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ card.description }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Scope -->
    <DocsSection id="scope" :title="t('docs.sync.sections.scope.title')" :icon="FolderSync">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.sync.sections.scope.intro') }}
      </p>

      <div class="space-y-4">
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.sync.sections.scope.fileSync.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.sync.sections.scope.fileSync.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.sync.sections.scope.storages.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.sync.sections.scope.storages.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Next Links -->
    <div class="flex flex-col sm:flex-row justify-between gap-4 pt-8 border-t mt-12">
      <NuxtLinkLocale to="/docs/architecture" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>&larr;</span>
        <span>{{ t('docs.architecture.title') }}</span>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/docs/architecture/extensions" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>{{ t('docs.architecture.nav.extensions') }}</span>
        <span>&rarr;</span>
      </NuxtLinkLocale>
    </div>
  </div>
</template>
