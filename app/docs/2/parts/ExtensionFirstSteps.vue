<script setup lang="ts">
/** The sections of "Build an Extension" from the prerequisites to the loaded dev extension. */
import { Terminal, Code, Settings, Check } from '@lucide/vue'

const { t } = useDocs()

// Content paths for code examples
const paths = {
  installNpm: '/extensions/install-npm',
  installPnpm: '/extensions/install-pnpm',
  installYarn: '/extensions/install-yarn',
  installBun: '/extensions/install-bun',
  runDev: '/extensions/run-dev',
}
</script>

<template>
  <!-- Prerequisites -->
  <DocsSection id="prerequisites" :title="t('docs.sections.prerequisites.title')" :icon="Settings">
    <ShadcnCard>
      <ShadcnCardContent class="pt-6">
        <ul class="space-y-3">
          <li class="flex items-start gap-3">
            <div class="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
              <Check class="w-4 h-4 text-primary" />
            </div>
            <div>
              <span class="font-medium">Node.js 18+</span>
              <span class="text-muted-foreground"> - {{ t('docs.sections.prerequisites.nodejs') }}</span>
            </div>
          </li>
          <li class="flex items-start gap-3">
            <div class="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
              <Check class="w-4 h-4 text-primary" />
            </div>
            <div>
              <span class="font-medium">npm, pnpm {{ t('docs.sections.prerequisites.or') }} yarn</span>
              <span class="text-muted-foreground"> - {{ t('docs.sections.prerequisites.packageManager') }}</span>
            </div>
          </li>
          <li class="flex items-start gap-3">
            <div class="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
              <Check class="w-4 h-4 text-primary" />
            </div>
            <div>
              <span class="font-medium">haex-vault</span>
              <span class="text-muted-foreground"> - {{ t('docs.sections.prerequisites.vault') }}</span>
              <NuxtLinkLocale to="/install" class="text-primary hover:underline ml-1">
                {{ t('docs.sections.prerequisites.download') }}
              </NuxtLinkLocale>
            </div>
          </li>
          <li class="flex items-start gap-3">
            <div class="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
              <Check class="w-4 h-4 text-primary" />
            </div>
            <div>
              <span class="font-medium">{{ t('docs.sections.prerequisites.webKnowledge') }}</span>
              <span class="text-muted-foreground"> - HTML, CSS, JavaScript/TypeScript</span>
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
            <ShadcnTabsTrigger value="npm" class="flex items-center gap-2">
              <Icon name="simple-icons:npm" class="w-4 h-4" />
              npm
            </ShadcnTabsTrigger>
            <ShadcnTabsTrigger value="pnpm" class="flex items-center gap-2">
              <Icon name="simple-icons:pnpm" class="w-4 h-4" />
              pnpm
            </ShadcnTabsTrigger>
            <ShadcnTabsTrigger value="yarn" class="flex items-center gap-2">
              <Icon name="simple-icons:yarn" class="w-4 h-4" />
              yarn
            </ShadcnTabsTrigger>
            <ShadcnTabsTrigger value="bun" class="flex items-center gap-2">
              <Icon name="simple-icons:bun" class="w-4 h-4" />
              bun
            </ShadcnTabsTrigger>
          </ShadcnTabsList>
          <ShadcnTabsContent value="npm" class="mt-4">
            <DocsCodeBlock :path="paths.installNpm" />
          </ShadcnTabsContent>
          <ShadcnTabsContent value="pnpm" class="mt-4">
            <DocsCodeBlock :path="paths.installPnpm" />
          </ShadcnTabsContent>
          <ShadcnTabsContent value="yarn" class="mt-4">
            <DocsCodeBlock :path="paths.installYarn" />
          </ShadcnTabsContent>
          <ShadcnTabsContent value="bun" class="mt-4">
            <DocsCodeBlock :path="paths.installBun" />
          </ShadcnTabsContent>
        </ShadcnTabs>
        <p class="text-sm text-muted-foreground">
          {{ t('docs.sections.quickstart.step1.description') }}
        </p>
      </DocsStep>

      <DocsStep :number="2" :title="t('docs.sections.quickstart.step2.title')">
        <p class="text-muted-foreground mb-3">
          {{ t('docs.sections.quickstart.step2.description') }}
        </p>
        <DocsAlert type="warning" :title="t('docs.sections.quickstart.step2.warning.title')">
          {{ t('docs.sections.quickstart.step2.warning.description') }}
        </DocsAlert>
      </DocsStep>

      <DocsStep :number="3" :title="t('docs.sections.quickstart.step3.title')">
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

    <!-- Screenshot -->
    <ShadcnCard class="mb-8 overflow-hidden">
      <img
        src="/images/docs/2/dev-extension-settings.png"
        :alt="t('docs.sections.loadDevExtension.screenshotAlt')"
        class="w-full"
      />
    </ShadcnCard>

    <div class="space-y-6">
      <DocsStep :number="1" :title="t('docs.sections.loadDevExtension.step1.title')">
        <p class="text-muted-foreground mb-3">
          {{ t('docs.sections.loadDevExtension.step1.description') }}
        </p>
      </DocsStep>

      <DocsStep :number="2" :title="t('docs.sections.loadDevExtension.step2.title')">
        <p class="text-muted-foreground mb-3">
          {{ t('docs.sections.loadDevExtension.step2.description') }}
        </p>
        <ShadcnCard class="mb-4">
          <ShadcnCardContent class="pt-6">
            <pre class="text-sm leading-relaxed"><code>/path/to/your/extension</code></pre>
          </ShadcnCardContent>
        </ShadcnCard>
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

    <DocsAlert type="info" :title="t('docs.sections.loadDevExtension.hotReload.title')" class="mt-6">
      {{ t('docs.sections.loadDevExtension.hotReload.description') }}
    </DocsAlert>

    <DocsAlert type="warning" :title="t('docs.sections.loadDevExtension.localOnly.title')" class="mt-4">
      {{ t('docs.sections.loadDevExtension.localOnly.description') }}
    </DocsAlert>

    <h3 class="font-semibold mt-8 mb-3">{{ t('docs.sections.loadDevExtension.config.title') }}</h3>
    <p class="text-muted-foreground mb-4">
      {{ t('docs.sections.loadDevExtension.config.description') }}
    </p>
    <ShadcnCard>
      <ShadcnCardContent class="pt-6">
        <pre class="text-sm leading-relaxed"><code>{
  "dev": {
    "port": 3000,
    "host": "localhost"
  },
  "build": {
    "distDir": "dist"
  }
}</code></pre>
      </ShadcnCardContent>
    </ShadcnCard>
  </DocsSection>
</template>
