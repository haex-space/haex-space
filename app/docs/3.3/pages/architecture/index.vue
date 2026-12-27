<script setup lang="ts">
import { Layers, Server, Database, Shield, RefreshCw, Puzzle, Monitor, Globe, ChevronRight } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useI18n()

useSeoMeta({
  title: () => `${t('docs.architecture.title')} - haex.space`,
  description: () => t('docs.architecture.subtitle'),
})

const tableOfContents = useState<Array<{ id: string; title: string; level?: number }>>('docs-toc')
tableOfContents.value = [
  { id: 'overview', title: t('docs.architecture.toc.overview'), level: 2 },
  { id: 'tech-stack', title: t('docs.architecture.toc.techStack'), level: 2 },
  { id: 'repositories', title: t('docs.architecture.toc.repositories'), level: 2 },
  { id: 'data-flow', title: t('docs.architecture.toc.dataFlow'), level: 2 },
  { id: 'security', title: t('docs.architecture.toc.security'), level: 2 },
  { id: 'services', title: t('docs.architecture.toc.services'), level: 2 },
]

const techStack = computed(() => [
  {
    icon: Monitor,
    title: t('docs.architecture.techStack.frontend.title'),
    items: ['Nuxt 4 + Vue 3 + TypeScript', t('docs.architecture.techStack.items.pinia'), 'Tailwind CSS']
  },
  {
    icon: Server,
    title: t('docs.architecture.techStack.backend.title'),
    items: ['Tauri 2 (Rust)', 'SQLite + SQLCipher', t('docs.architecture.techStack.items.crdt'), t('docs.architecture.techStack.items.host')]
  },
  {
    icon: RefreshCw,
    title: t('docs.architecture.techStack.sync.title'),
    items: [t('docs.architecture.techStack.items.iroh'), t('docs.architecture.techStack.items.nostr'), t('docs.architecture.techStack.items.deviceList'), t('docs.architecture.techStack.items.hlc')]
  },
  {
    icon: Puzzle,
    title: t('docs.architecture.techStack.extensions.title'),
    items: [t('docs.architecture.techStack.items.iframe'), '@haex-space/vault-sdk', t('docs.architecture.techStack.items.permissions'), t('docs.architecture.techStack.items.bundles')]
  }
])

const repositories = computed(() => [
  { name: 'haex-vault', url: 'https://github.com/haex-space/haex-vault', description: t('docs.architecture.repos.vault'), stack: 'Tauri 2 + Nuxt + Rust' },
  { name: 'vault-sdk', url: 'https://github.com/haex-space/vault-sdk', description: t('docs.architecture.repos.sdk'), stack: 'TypeScript + Rust' },
  { name: 'haextension', url: 'https://github.com/haex-space/haextension', description: t('docs.architecture.repos.extensions'), stack: 'Monorepo' },
  { name: 'haex-crdt', url: 'https://github.com/haexmas/haex-crdt', description: t('docs.architecture.repos.crdt'), stack: 'Rust' },
])

const dataFlowSteps = computed(() => [
  { title: t('docs.architecture.sections.dataFlow.steps.step1.title'), description: t('docs.architecture.sections.dataFlow.steps.step1.description') },
  { title: t('docs.architecture.sections.dataFlow.steps.step2.title'), description: t('docs.architecture.sections.dataFlow.steps.step2.description') },
  { title: t('docs.architecture.sections.dataFlow.steps.step3.title'), description: t('docs.architecture.sections.dataFlow.steps.step3.description') },
  { title: t('docs.architecture.sections.dataFlow.steps.step4.title'), description: t('docs.architecture.sections.dataFlow.steps.step4.description') },
])

const securityCards = computed(() => [
  { title: t('docs.architecture.sections.security.encryption.title'), description: t('docs.architecture.sections.security.encryption.description') },
  { title: t('docs.architecture.sections.security.devices.title'), description: t('docs.architecture.sections.security.devices.description') },
  { title: t('docs.architecture.sections.security.transport.title'), description: t('docs.architecture.sections.security.transport.description') },
  { title: t('docs.architecture.sections.security.secrets.title'), description: t('docs.architecture.sections.security.secrets.description') },
])

const services = computed(() => [
  { title: t('docs.architecture.sections.services.relays.title'), description: t('docs.architecture.sections.services.relays.description') },
  { title: t('docs.architecture.sections.services.marketplace.title'), description: t('docs.architecture.sections.services.marketplace.description') },
  { title: t('docs.architecture.sections.services.storages.title'), description: t('docs.architecture.sections.services.storages.description') },
  { title: t('docs.architecture.sections.services.models.title'), description: t('docs.architecture.sections.services.models.description') },
])

const overviewDiagram = computed(() => `graph TD
    subgraph device["${t('docs.architecture.diagram.device')}"]
        UI["${t('docs.architecture.diagram.frontend')}<br>(${t('docs.architecture.diagram.frontendParts')})"]
        Backend["${t('docs.architecture.diagram.backend')}<br>${t('docs.architecture.diagram.backendParts')}"]
        DB[("vault.db<br>SQLite + SQLCipher")]
        UI -->|"${t('docs.architecture.diagram.commands')}"| Backend
        Backend --> DB
    end
    Backend <-->|"${t('docs.architecture.diagram.direct')}"| Other["${t('docs.architecture.diagram.others')}"]
    Backend -.->|"${t('docs.architecture.diagram.presence')}"| Nostr["Nostr relays"]
    Backend -.->|"${t('docs.architecture.diagram.relayed')}"| Relay["iroh relays"]`)
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="mb-12">
      <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <NuxtLinkLocale to="/docs" class="hover:text-foreground">{{ t('docs.nav.gettingStarted') }}</NuxtLinkLocale>
        <ChevronRight class="w-4 h-4" />
        <span>{{ t('docs.architecture.title') }}</span>
      </div>
      <h1 class="text-3xl md:text-4xl font-bold mb-4">{{ t('docs.architecture.title') }}</h1>
      <p class="text-lg text-muted-foreground">
        {{ t('docs.architecture.subtitle') }}
      </p>
    </div>

    <!-- Overview -->
    <DocsSection id="overview" :title="t('docs.architecture.sections.overview.title')" :icon="Layers">
      <p class="text-muted-foreground leading-relaxed mb-6">
        {{ t('docs.architecture.sections.overview.intro') }}
      </p>

      <ShadcnCard class="mb-6 overflow-hidden">
        <ShadcnCardContent class="pt-6">
          <MermaidDiagram :diagram="overviewDiagram" />
        </ShadcnCardContent>
      </ShadcnCard>

      <p class="text-muted-foreground leading-relaxed">
        {{ t('docs.architecture.sections.overview.description') }}
      </p>
    </DocsSection>

    <!-- Tech Stack -->
    <DocsSection id="tech-stack" :title="t('docs.architecture.sections.techStack.title')" :icon="Server">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.architecture.sections.techStack.intro') }}
      </p>

      <div class="grid md:grid-cols-2 gap-4">
        <ShadcnCard v-for="tech in techStack" :key="tech.title">
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base flex items-center gap-2">
              <component :is="tech.icon" class="w-4 h-4 text-primary" />
              {{ tech.title }}
            </ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <ul class="text-sm text-muted-foreground space-y-1">
              <li v-for="item in tech.items" :key="item" class="flex items-center gap-2">
                <span class="w-1.5 h-1.5 rounded-full bg-primary/50" />
                {{ item }}
              </li>
            </ul>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Repositories -->
    <DocsSection id="repositories" :title="t('docs.architecture.sections.repositories.title')" :icon="Database">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.architecture.sections.repositories.intro') }}
      </p>

      <ShadcnCard>
        <ShadcnCardContent class="pt-6">
          <div class="space-y-4">
            <div v-for="repo in repositories" :key="repo.name" class="flex items-start gap-4 pb-4 border-b last:border-0 last:pb-0">
              <div class="flex-1">
                <a
                  :href="repo.url"
                  target="_blank"
                  rel="noopener"
                  class="font-mono text-primary hover:underline"
                >
                  {{ repo.name }}
                </a>
                <p class="text-sm text-muted-foreground mt-1">{{ repo.description }}</p>
              </div>
              <ShadcnBadge variant="secondary" class="shrink-0">{{ repo.stack }}</ShadcnBadge>
            </div>
          </div>
        </ShadcnCardContent>
      </ShadcnCard>
    </DocsSection>

    <!-- Data Flow -->
    <DocsSection id="data-flow" :title="t('docs.architecture.sections.dataFlow.title')" :icon="RefreshCw">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.architecture.sections.dataFlow.intro') }}
      </p>

      <div class="space-y-4">
        <div v-for="(step, index) in dataFlowSteps" :key="index" class="flex items-start gap-4">
          <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span class="text-primary font-bold">{{ index + 1 }}</span>
          </div>
          <div>
            <h4 class="font-medium">{{ step.title }}</h4>
            <p class="text-sm text-muted-foreground">{{ step.description }}</p>
          </div>
        </div>
      </div>
    </DocsSection>

    <!-- Security -->
    <DocsSection id="security" :title="t('docs.architecture.sections.security.title')" :icon="Shield">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.architecture.sections.security.intro') }}
      </p>

      <div class="space-y-4">
        <ShadcnCard v-for="card in securityCards" :key="card.title">
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ card.title }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ card.description }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Online services -->
    <DocsSection id="services" :title="t('docs.architecture.sections.services.title')" :icon="Globe">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.architecture.sections.services.intro') }}
      </p>

      <div class="grid md:grid-cols-2 gap-4 mb-6">
        <ShadcnCard v-for="service in services" :key="service.title">
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ service.title }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ service.description }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>

      <DocsAlert type="info" :title="t('docs.architecture.sections.services.noAccount.title')">
        {{ t('docs.architecture.sections.services.noAccount.description') }}
      </DocsAlert>
    </DocsSection>

    <!-- Next Links -->
    <div class="flex flex-col sm:flex-row justify-between gap-4 pt-8 border-t mt-12">
      <NuxtLinkLocale to="/docs" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>&larr;</span>
        <span>{{ t('docs.nav.introduction') }}</span>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/docs/architecture/sync" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>{{ t('docs.architecture.nav.sync') }}</span>
        <span>&rarr;</span>
      </NuxtLinkLocale>
    </div>
  </div>
</template>
