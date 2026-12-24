<script setup lang="ts">
import { Rocket, Key, Package, Upload, CheckCircle, FileArchive, Terminal } from '@lucide/vue'

definePageMeta({
  layout: 'docs'
})

const { t } = useI18n()

useSeoMeta({
  title: () => `${t('docs.publishing.title')} - haex.space`,
  description: () => t('docs.publishing.subtitle'),
})

// Set table of contents
const tableOfContents = useState('docs-toc')
tableOfContents.value = [
  { id: 'overview', title: t('docs.publishing.toc.overview'), level: 2 },
  { id: 'signing', title: t('docs.publishing.toc.signing'), level: 2 },
  { id: 'building', title: t('docs.publishing.toc.building'), level: 2 },
  { id: 'packaging', title: t('docs.publishing.toc.packaging'), level: 2 },
  { id: 'submitting', title: t('docs.publishing.toc.submitting'), level: 2 },
  { id: 'updates', title: t('docs.publishing.toc.updates'), level: 2 },
]

const code = {
  keygen: `# haex init already created a keypair. To generate another one:
npx haex keygen -o ../my-extension-keys

# This creates:
# - ../my-extension-keys/public.key   (copy it into "publicKey" in manifest.json)
# - ../my-extension-keys/private.key  (keep secret!)
#
# keygen overwrites existing keys without asking. Never point it at the keys of a
# published extension: without its private key you cannot publish updates.`,

  gitignore: `# Add to .gitignore
haextension/private.key`,

  buildAndSign: `# Build your extension (e.g., with Vite)
npm run build

# Sign and package the build output (run from the project root)
npx haex sign dist -k haextension/private.key

# Output: my-extension-1.0.0.xt`,

  packageJson: `{
  "scripts": {
    "ext:dev": "vite",
    "ext:build": "vite build && haex sign dist -k ./haextension/private.key"
  }
}`,

  signOutput: `$ npx haex sign dist -k haextension/private.key
✓ Adding migrations from src/database/migrations as database/migrations
✓ Extension packaged: my-extension-1.0.0.xt (42 files)

✓ Extension signed and packaged: my-extension-1.0.0.xt

$ npx haex verify my-extension-1.0.0.xt
valid: my-extension 1.0.0, 41 files, key <publicKey>`,

  manifestVersion: `{
  "name": "my-extension",
  "version": "1.1.0"
}`
}

const publishingSteps = computed(() => [
  {
    icon: CheckCircle,
    title: t('docs.publishing.steps.test.title'),
    description: t('docs.publishing.steps.test.description')
  },
  {
    icon: Key,
    title: t('docs.publishing.steps.sign.title'),
    description: t('docs.publishing.steps.sign.description')
  },
  {
    icon: Upload,
    title: t('docs.publishing.steps.upload.title'),
    description: t('docs.publishing.steps.upload.description')
  },
  {
    icon: Rocket,
    title: t('docs.publishing.steps.update.title'),
    description: t('docs.publishing.steps.update.description')
  }
])

const aboutItems = ['algorithm', 'publicKey', 'privateKey', 'signature']
const checklistItems = ['item1', 'item2', 'item3', 'item4', 'item5']
const submitSteps = ['step1', 'step2', 'step3', 'step4']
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
        <span>{{ t('docs.nav.publishing') }}</span>
      </div>
      <h1 class="text-4xl font-bold mb-4">{{ t('docs.publishing.title') }}</h1>
      <p class="text-xl text-muted-foreground">{{ t('docs.publishing.subtitle') }}</p>
    </div>

    <!-- Overview -->
    <DocsSection id="overview" :title="t('docs.publishing.sections.overview.title')" :icon="Rocket">
      <p class="text-muted-foreground mb-6">{{ t('docs.publishing.sections.overview.intro') }}</p>

      <div class="grid md:grid-cols-2 gap-4">
        <ShadcnCard v-for="step in publishingSteps" :key="step.title">
          <ShadcnCardContent class="pt-6">
            <div class="flex items-start gap-4">
              <div class="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <component :is="step.icon" class="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 class="font-medium mb-1">{{ step.title }}</h4>
                <p class="text-sm text-muted-foreground">{{ step.description }}</p>
              </div>
            </div>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </DocsSection>

    <!-- Signing -->
    <DocsSection id="signing" :title="t('docs.publishing.sections.signing.title')" :icon="Key">
      <p class="text-muted-foreground mb-6">{{ t('docs.publishing.sections.signing.intro') }}</p>

      <h3 class="font-semibold mb-3">{{ t('docs.publishing.sections.signing.keygen') }}</h3>
      <p class="text-sm text-muted-foreground mb-3">{{ t('docs.publishing.sections.signing.keygenDesc') }}</p>
      <DocsCodeBlock :code="code.keygen" language="bash" class="mb-6" />

      <DocsAlert type="danger" class="mb-6">
        <strong>{{ t('docs.publishing.sections.signing.warning.title') }}:</strong>
        {{ t('docs.publishing.sections.signing.warning.description') }}
      </DocsAlert>

      <h3 class="font-semibold mb-3">{{ t('docs.publishing.sections.signing.protect') }}</h3>
      <DocsCodeBlock :code="code.gitignore" language="bash" />

      <div class="mt-6 p-4 bg-muted rounded-lg">
        <h4 class="font-medium mb-2">{{ t('docs.publishing.sections.signing.about.title') }}</h4>
        <ul class="text-sm text-muted-foreground space-y-2">
          <li v-for="item in aboutItems" :key="item">{{ t(`docs.publishing.sections.signing.about.${item}`) }}</li>
        </ul>
      </div>
    </DocsSection>

    <!-- Building -->
    <DocsSection id="building" :title="t('docs.publishing.sections.building.title')" :icon="Terminal">
      <p class="text-muted-foreground mb-6">{{ t('docs.publishing.sections.building.intro') }}</p>

      <DocsCodeBlock :code="code.buildAndSign" language="bash" class="mb-6" />

      <h3 class="font-semibold mb-3">{{ t('docs.publishing.sections.building.npm') }}</h3>
      <p class="text-sm text-muted-foreground mb-3">{{ t('docs.publishing.sections.building.npmDesc') }}</p>
      <DocsCodeBlock :code="code.packageJson" language="json" />
    </DocsSection>

    <!-- Packaging -->
    <DocsSection id="packaging" :title="t('docs.publishing.sections.packaging.title')" :icon="Package">
      <p class="text-muted-foreground mb-6">{{ t('docs.publishing.sections.packaging.intro') }}</p>

      <DocsCodeBlock :code="code.signOutput" language="bash" class="mb-6" />

      <h3 class="font-semibold mb-3">{{ t('docs.publishing.sections.packaging.contents') }}</h3>
      <div class="bg-muted rounded-lg p-4">
        <ul class="text-sm space-y-2 font-mono">
          <li class="flex items-center gap-2">
            <FileArchive class="w-4 h-4 text-primary" />
            <span>my-extension-1.0.0.xt</span>
            <span class="text-muted-foreground text-xs">(zip archive)</span>
          </li>
          <li class="pl-6 text-muted-foreground">├── index.html, assets/ ...</li>
          <li class="pl-6 text-muted-foreground">├── database/migrations/ ...</li>
          <li class="pl-6 text-muted-foreground">└── haextension/</li>
          <li class="pl-12 text-muted-foreground">├── manifest.json</li>
          <li class="pl-12 text-muted-foreground">├── signature.json</li>
          <li class="pl-12 text-muted-foreground">└── icon.png</li>
        </ul>
      </div>

      <DocsAlert type="info" class="mt-6">
        {{ t('docs.publishing.sections.packaging.note') }}
      </DocsAlert>
    </DocsSection>

    <!-- Submitting -->
    <DocsSection id="submitting" :title="t('docs.publishing.sections.submitting.title')" :icon="Upload">
      <p class="text-muted-foreground mb-6">{{ t('docs.publishing.sections.submitting.intro') }}</p>

      <div class="space-y-4">
        <DocsStep v-for="(step, index) in submitSteps" :key="step" :number="index + 1" :title="t(`docs.publishing.sections.submitting.${step}.title`)">
          <p class="text-sm text-muted-foreground">{{ t(`docs.publishing.sections.submitting.${step}.description`) }}</p>
        </DocsStep>
      </div>

      <div class="mt-8 p-6 bg-primary/5 border border-primary/20 rounded-lg">
        <h4 class="font-semibold mb-2">{{ t('docs.publishing.sections.submitting.checklist.title') }}</h4>
        <ul class="text-sm space-y-2">
          <li v-for="item in checklistItems" :key="item" class="flex items-center gap-2">
            <CheckCircle class="w-4 h-4 text-success" />
            {{ t(`docs.publishing.sections.submitting.checklist.${item}`) }}
          </li>
        </ul>
      </div>

      <DocsAlert type="info" class="mt-6">
        {{ t('docs.publishing.sections.submitting.alternatives') }}
      </DocsAlert>
    </DocsSection>

    <!-- Updates -->
    <DocsSection id="updates" :title="t('docs.publishing.sections.updates.title')" :icon="Rocket">
      <p class="text-muted-foreground mb-6">{{ t('docs.publishing.sections.updates.intro') }}</p>

      <DocsCodeBlock :code="code.manifestVersion" language="json" class="mb-6" />

      <DocsAlert type="warning">
        {{ t('docs.publishing.sections.updates.warning') }}
      </DocsAlert>
    </DocsSection>

    <!-- Navigation -->
    <div class="flex justify-between pt-8 border-t mt-12">
      <NuxtLinkLocale to="/docs/extensions/database" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>&larr;</span>
        <span>{{ t('docs.nav.database') }}</span>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/docs/sdk" class="group flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <span>{{ t('docs.nav.sdkOverview') }}</span>
        <span>&rarr;</span>
      </NuxtLinkLocale>
    </div>
  </div>
</template>
