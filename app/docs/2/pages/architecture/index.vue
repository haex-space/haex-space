<script setup lang="ts">
import { Layers, Server, Database, Shield, RefreshCw, Puzzle, Smartphone, Monitor, ChevronRight } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useDocs()

useSeoMeta({
  title: 'Architecture Overview - Developer Documentation - haex.space',
  description: 'Comprehensive architecture documentation for haex-vault. Learn about the system design, components, and how they work together.',
})

const tableOfContents = useState<Array<{ id: string; title: string; level?: number }>>('docs-toc')
tableOfContents.value = [
  { id: 'overview', title: t('docs.architecture.toc.overview'), level: 2 },
  { id: 'tech-stack', title: t('docs.architecture.toc.techStack'), level: 2 },
  { id: 'repositories', title: t('docs.architecture.toc.repositories'), level: 2 },
  { id: 'project-structure', title: t('docs.architecture.toc.projectStructure'), level: 2 },
  { id: 'data-flow', title: t('docs.architecture.toc.dataFlow'), level: 2 },
  { id: 'security', title: t('docs.architecture.toc.security'), level: 2 },
]

const techStack = computed(() => [
  {
    icon: Monitor,
    title: t('docs.architecture.techStack.frontend.title'),
    items: ['Vue 3 + TypeScript', 'Pinia State Management', 'Drizzle ORM', 'shadcn-vue / Tailwind']
  },
  {
    icon: Server,
    title: t('docs.architecture.techStack.backend.title'),
    items: ['Tauri 2 (Rust)', 'SQLite + SQLCipher', 'CRDT Engine (UHLC)', 'Extension Runtime']
  },
  {
    icon: RefreshCw,
    title: t('docs.architecture.techStack.sync.title'),
    items: ['haex-sync-server (HTTP + WebSocket)', 'DID-based auth', 'Column-Level HLC', 'E2E Encryption (AES-256-GCM)']
  },
  {
    icon: Puzzle,
    title: t('docs.architecture.techStack.extensions.title'),
    items: ['Iframe / Tauri WebviewWindow', '@haex-space/vault-sdk', 'Permission System', 'Hot Reload (Dev)']
  }
])

const repositories = [
  { name: 'haex-vault', description: t('docs.architecture.repos.vault'), stack: 'Tauri 2 + Vue 3' },
  { name: 'haex-sync-server', description: t('docs.architecture.repos.syncServer'), stack: 'Custom HTTP + WS' },
  { name: 'haex-marketplace', description: t('docs.architecture.repos.marketplace'), stack: 'Hono' },
  { name: 'haex-vault-sdk', description: t('docs.architecture.repos.sdk'), stack: 'TypeScript' },
  { name: 'haex-space', description: t('docs.architecture.repos.website'), stack: 'Nuxt 3' },
]
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="mb-12">
      <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <DocsLink to="/docs" class="hover:text-foreground">{{ t('docs.nav.gettingStarted') }}</DocsLink>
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

      <!-- Architecture Diagram -->
      <ShadcnCard class="mb-6 overflow-hidden">
        <ShadcnCardContent class="pt-6">
          <MermaidDiagram diagram="graph TD
    subgraph vault[&quot;haex-vault&quot;]
        subgraph fe[&quot;Vue 3 Frontend&quot;]
            Stores[&quot;Stores (Pinia)&quot;]
            Composables[&quot;Composables (Handlers)&quot;]
            Components[&quot;Components (shadcn-vue)&quot;]
        end
        Stores & Composables & Components --> IPC[&quot;Tauri IPC&quot;]
        subgraph rust[&quot;Tauri Backend (Rust)&quot;]
            CRDT[&quot;CRDT Engine&quot;]
            Ext[&quot;Extension Runtime&quot;]
            DB[&quot;Database (SQLite/SQLCipher)&quot;]
        end
        IPC --> CRDT & Ext & DB
    end
    CRDT -->|&quot;HTTPS/WSS&quot;| SyncServer[&quot;haex-sync-server (HTTP + WebSocket)&quot;]
    DB -->|&quot;Encrypted&quot;| LocalDB[&quot;Local SQLite DB (SQLCipher Vault)&quot;]" />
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
                  :href="`https://github.com/haex-space/${repo.name}`"
                  target="_blank"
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

    <!-- Project Structure -->
    <DocsSection id="project-structure" :title="t('docs.architecture.sections.projectStructure.title')" :icon="Layers">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.architecture.sections.projectStructure.intro') }}
      </p>

      <ShadcnCard>
        <ShadcnCardContent class="pt-6">
          <pre class="text-sm leading-relaxed overflow-x-auto"><code>haex-vault/
├── src/                      # Vue Frontend
│   ├── components/           # Vue Components (shadcn-vue)
│   ├── stores/               # Pinia Stores
│   │   ├── vault/            # Vault Management
│   │   ├── sync/             # Sync Engine & Orchestrator
│   │   │   ├── orchestrator/ # Push/Pull/Realtime Logic
│   │   │   ├── engine.ts     # Key Management
│   │   │   ├── backends.ts   # Backend Configuration
│   │   │   └── syncEvents.ts # Event Bus for Updates
│   │   └── extensions/       # Extension Store
│   ├── composables/          # IPC Handlers & Utilities
│   │   └── handlers/         # Tauri Command Wrappers
│   ├── database/             # Drizzle Schemas
│   └── utils/crypto/         # Encryption Utilities
├── src-tauri/                # Rust Backend
│   ├── src/
│   │   ├── crdt/             # CRDT Implementation
│   │   │   ├── commands.rs   # Tauri Commands
│   │   │   ├── trigger.rs    # SQL Trigger Generation
│   │   │   └── hlc.rs        # Hybrid Logical Clock
│   │   ├── extension/        # Extension Runtime
│   │   │   ├── core/         # Manager, Manifest, Protocol
│   │   │   ├── database/     # SQL Execution & Validation
│   │   │   ├── permissions/  # Permission Enforcement
│   │   │   └── webview/      # Multi-Window Management
│   │   ├── database/         # SQLite Connection & Migrations
│   │   └── lib.rs            # Tauri Command Registration
│   └── migrations/           # SQL Migrations
└── .claude/                  # Knowledge Database</code></pre>
        </ShadcnCardContent>
      </ShadcnCard>
    </DocsSection>

    <!-- Data Flow -->
    <DocsSection id="data-flow" :title="t('docs.architecture.sections.dataFlow.title')" :icon="RefreshCw">
      <p class="text-muted-foreground mb-6">
        {{ t('docs.architecture.sections.dataFlow.intro') }}
      </p>

      <ShadcnCard class="mb-6">
        <ShadcnCardContent class="pt-6">
          <MermaidDiagram diagram="flowchart LR
    UA[&quot;User Action&quot;] --> VC[&quot;Vue Component&quot;] --> PS[&quot;Pinia Store&quot;] --> IPC[&quot;Tauri IPC&quot;] --> RB[&quot;Rust Backend&quot;] --> DB[&quot;SQLite&quot;]" />
        </ShadcnCardContent>
      </ShadcnCard>

      <div class="space-y-4">
        <div class="flex items-start gap-4">
          <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span class="text-primary font-bold">1</span>
          </div>
          <div>
            <h4 class="font-medium">{{ t('docs.architecture.sections.dataFlow.steps.step1.title') }}</h4>
            <p class="text-sm text-muted-foreground">{{ t('docs.architecture.sections.dataFlow.steps.step1.description') }}</p>
          </div>
        </div>
        <div class="flex items-start gap-4">
          <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span class="text-primary font-bold">2</span>
          </div>
          <div>
            <h4 class="font-medium">{{ t('docs.architecture.sections.dataFlow.steps.step2.title') }}</h4>
            <p class="text-sm text-muted-foreground">{{ t('docs.architecture.sections.dataFlow.steps.step2.description') }}</p>
          </div>
        </div>
        <div class="flex items-start gap-4">
          <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span class="text-primary font-bold">3</span>
          </div>
          <div>
            <h4 class="font-medium">{{ t('docs.architecture.sections.dataFlow.steps.step3.title') }}</h4>
            <p class="text-sm text-muted-foreground">{{ t('docs.architecture.sections.dataFlow.steps.step3.description') }}</p>
          </div>
        </div>
        <div class="flex items-start gap-4">
          <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span class="text-primary font-bold">4</span>
          </div>
          <div>
            <h4 class="font-medium">{{ t('docs.architecture.sections.dataFlow.steps.step4.title') }}</h4>
            <p class="text-sm text-muted-foreground">{{ t('docs.architecture.sections.dataFlow.steps.step4.description') }}</p>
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
        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.architecture.sections.security.encryption.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.architecture.sections.security.encryption.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>

        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.architecture.sections.security.twoPassword.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground mb-4">{{ t('docs.architecture.sections.security.twoPassword.description') }}</p>
            <ul class="text-sm text-muted-foreground space-y-2">
              <li class="flex items-start gap-2">
                <span class="w-1.5 h-1.5 rounded-full bg-primary/50 mt-2" />
                <span><strong>{{ t('docs.architecture.sections.security.twoPassword.vault') }}:</strong> {{ t('docs.architecture.sections.security.twoPassword.vaultDesc') }}</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="w-1.5 h-1.5 rounded-full bg-primary/50 mt-2" />
                <span><strong>{{ t('docs.architecture.sections.security.twoPassword.server') }}:</strong> {{ t('docs.architecture.sections.security.twoPassword.serverDesc') }}</span>
              </li>
            </ul>
          </ShadcnCardContent>
        </ShadcnCard>

        <ShadcnCard>
          <ShadcnCardHeader class="pb-2">
            <ShadcnCardTitle class="text-base">{{ t('docs.architecture.sections.security.e2e.title') }}</ShadcnCardTitle>
          </ShadcnCardHeader>
          <ShadcnCardContent>
            <p class="text-sm text-muted-foreground">{{ t('docs.architecture.sections.security.e2e.description') }}</p>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Next Links -->
    <div class="flex flex-col sm:flex-row justify-between gap-4 pt-8 border-t mt-12">
      <DocsLink to="/docs" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>&larr;</span>
        <span>{{ t('docs.nav.introduction') }}</span>
      </DocsLink>
      <DocsLink to="/docs/architecture/sync" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>{{ t('docs.architecture.nav.sync') }}</span>
        <span>&rarr;</span>
      </DocsLink>
    </div>
  </div>
</template>
