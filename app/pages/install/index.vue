<script setup lang="ts">
import { ExternalLink, FlaskConical } from '@lucide/vue'
import type { DownloadItem } from '~/components/DownloadLinks.vue'

const { t, te } = useI18n()

useSeoMeta({
  title: () => t('download.seo.title'),
  description: () => t('download.seo.description'),
})

interface ReleaseAsset {
  name: string
  browser_download_url: string
  size: number
}

interface Release {
  tag_name: string
  assets: ReleaseAsset[]
  prerelease: boolean
  published_at: string
}

const {
  linux: releasedLinuxMethods,
  homebrew,
  failed: methodsFailed,
  refresh: reloadMethods,
} = await useInstallMethods()

// A release may add a method before this site has its texts
const linuxMethods = computed(() =>
  releasedLinuxMethods.value.filter((method) => te(`installMethods.linux.${method.id}.title`))
)

// Fetch latest stable release (via cached server API)
const { data: release, pending, error: releaseError } = await useFetch<Release>('/api/releases/latest')

// Fetch latest nightly release
const nightlyRelease = ref<Release | null>(null)
const nightlyPending = ref(true)
const nightlyFailed = ref(false)

type PlatformTab = 'macos' | 'linux' | 'windows' | 'mobile'
const platformTab = ref<PlatformTab>('macos')

onMounted(async () => {
  // Preselect the visitor's platform
  const ua = navigator.userAgent
  if (/android|iphone|ipad|ipod/i.test(ua)) platformTab.value = 'mobile'
  else if (/windows/i.test(ua)) platformTab.value = 'windows'
  else if (/linux|x11/i.test(ua)) platformTab.value = 'linux'

  try {
    const releases = await $fetch<Release[]>('/api/releases')
    const nightly = releases.find((r) => r.tag_name.startsWith('nightly-'))
    if (nightly) {
      nightlyRelease.value = nightly
    }
  } catch {
    nightlyFailed.value = true
  } finally {
    nightlyPending.value = false
  }
})

// Active release channel (stable or nightly)
const activeTab = ref<'stable' | 'nightly'>('stable')

const currentRelease = computed(() =>
  activeTab.value === 'stable' ? release.value : nightlyRelease.value
)

const currentPending = computed(() =>
  activeTab.value === 'stable' ? pending.value : nightlyPending.value
)

const currentFailed = computed(() =>
  activeTab.value === 'stable' ? !!releaseError.value : nightlyFailed.value
)

const version = computed(() => {
  const tag = currentRelease.value?.tag_name
  if (!tag) return '...'
  if (tag.startsWith('nightly-')) {
    // Format: nightly-20260107-abc1234 -> 20260107-abc1234
    return tag.replace('nightly-', '')
  }
  return tag.replace('v', '')
})

const nightlyDate = computed(() => {
  if (!nightlyRelease.value?.published_at) return null
  return new Date(nightlyRelease.value.published_at).toLocaleDateString()
})

/**
 * Asset names follow `haexvault-<version>-<os>-<arch>.<ext>` (e.g.
 * `haexvault-3.0.0-linux-x86_64.AppImage`). Patterns are tried in order, so
 * the older Tauri-style names (`..._amd64.deb`, `..._x64-setup.exe`) stay as
 * fallback for releases that were built before the rename.
 */
interface DownloadDef {
  label: string
  patterns: string[]
}

function resolveDownloads(defs: DownloadDef[]): DownloadItem[] {
  const assets = currentRelease.value?.assets ?? []
  return defs.map((def) => {
    for (const pattern of def.patterns) {
      const asset = assets.find((a) => a.name.endsWith(pattern))
      if (asset) {
        return { label: def.label, url: asset.browser_download_url, size: formatBytes(asset.size, 1) }
      }
    }
    return { label: def.label }
  })
}

const macosDownloads = computed(() => resolveDownloads([
  { label: 'macOS Apple Silicon (.dmg)', patterns: ['macos-aarch64.dmg', 'aarch64.dmg'] },
  { label: 'macOS Intel (.dmg)', patterns: ['macos-x86_64.dmg', 'x64.dmg'] },
]))

const linuxAppImage = computed(() => resolveDownloads([
  { label: 'AppImage (x64)', patterns: ['linux-x86_64.AppImage', 'amd64.AppImage'] },
]))
const linuxDeb = computed(() => resolveDownloads([
  { label: 'Debian/Ubuntu (.deb)', patterns: ['linux-x86_64.deb', 'amd64.deb'] },
]))
const linuxRpm = computed(() => resolveDownloads([
  { label: 'Fedora/RHEL/openSUSE (.rpm)', patterns: ['linux-x86_64.rpm', 'x86_64.rpm'] },
]))

/** Direct downloads that belong to a package-manager card (pacman has none) */
const linuxMethodDownloads = computed<Record<string, DownloadItem[]>>(() => ({
  apt: linuxDeb.value,
  dnf: linuxRpm.value,
  zypper: linuxRpm.value,
}))

const windowsDownloads = computed(() => resolveDownloads([
  { label: 'Windows Installer (.exe)', patterns: ['windows-x86_64.exe', 'x64-setup.exe'] },
  { label: 'Windows MSI (.msi)', patterns: ['windows-x86_64.msi', 'x64_en-US.msi'] },
]))

const androidDownloads = computed(() => resolveDownloads([
  { label: 'Android ARM64 (.apk)', patterns: ['-arm64.apk', '_universal.apk'] },
  { label: 'Android x86_64 (.apk)', patterns: ['-x86_64.apk'] },
]))

const appimageCmd = `# Make executable and run — no install needed
chmod +x haexvault-*.AppImage
./haexvault-*.AppImage`

const versionLabel = computed(() => (activeTab.value === 'stable' ? `v${version.value}` : version.value))
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="container mx-auto px-4 py-16 text-center">
      <ShadcnBadge variant="secondary" class="mb-4">
        {{ t('download.badge') }}
      </ShadcnBadge>
      <h1 class="text-4xl md:text-5xl font-bold tracking-tight mb-4">
        {{ t('download.title') }}
      </h1>
      <p class="text-xl text-muted-foreground max-w-2xl mx-auto mb-6">
        {{ t('download.subtitle') }}
      </p>

      <!-- Release channel -->
      <div class="flex justify-center gap-2 mb-4">
        <ShadcnButton
          :variant="activeTab === 'stable' ? 'default' : 'outline'"
          size="sm"
          @click="activeTab = 'stable'"
        >
          {{ t('download.stable') }}
        </ShadcnButton>
        <ShadcnButton
          :variant="activeTab === 'nightly' ? 'default' : 'outline'"
          size="sm"
          :disabled="!nightlyRelease"
          @click="activeTab = 'nightly'"
        >
          <FlaskConical class="w-4 h-4 mr-1" />
          {{ t('download.nightly') }}
        </ShadcnButton>
      </div>

      <p class="text-sm text-muted-foreground">
        <template v-if="activeTab === 'stable'">
          {{ t('download.currentVersion') }}: <span class="font-mono">v{{ version }}</span>
        </template>
        <template v-else>
          {{ t('download.nightlyVersion') }}: <span class="font-mono">{{ version }}</span>
          <span v-if="nightlyDate" class="ml-2 text-xs">({{ nightlyDate }})</span>
        </template>
        <a
          href="https://github.com/haex-space/haex-vault/releases"
          target="_blank"
          class="inline-flex items-center gap-1 ml-2 text-primary hover:underline"
        >
          {{ t('download.allReleases') }}
          <ExternalLink class="w-3 h-3" />
        </a>
      </p>

      <div v-if="activeTab === 'nightly'" class="mt-4 max-w-xl mx-auto">
        <div class="flex items-start gap-3 p-4 rounded-lg border border-warning/50 bg-warning/10 text-left">
          <FlaskConical class="h-5 w-5 text-warning shrink-0 mt-0.5" />
          <div>
            <p class="font-medium text-foreground">{{ t('download.nightlyWarning.title') }}</p>
            <p class="text-sm text-muted-foreground mt-1">{{ t('download.nightlyWarning.description') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Platforms -->
    <section class="container mx-auto px-4 pb-16">
      <ShadcnTabs v-model="platformTab" class="max-w-4xl mx-auto">
        <ShadcnTabsList class="grid h-auto w-full grid-cols-2 gap-2 sm:grid-cols-4">
          <ShadcnTabsTrigger value="macos">
            <Icon name="mdi:apple" class="w-4 h-4 mr-2" />
            macOS
          </ShadcnTabsTrigger>
          <ShadcnTabsTrigger value="linux">
            <Icon name="mdi:linux" class="w-4 h-4 mr-2" />
            Linux
          </ShadcnTabsTrigger>
          <ShadcnTabsTrigger value="windows">
            <Icon name="mdi:microsoft-windows" class="w-4 h-4 mr-2" />
            Windows
          </ShadcnTabsTrigger>
          <ShadcnTabsTrigger value="mobile">
            <Icon name="mdi:cellphone" class="w-4 h-4 mr-2" />
            {{ t('download.mobile') }}
          </ShadcnTabsTrigger>
        </ShadcnTabsList>

        <!-- macOS -->
        <ShadcnTabsContent value="macos" class="space-y-6">
          <ShadcnCard>
            <ShadcnCardHeader>
              <ShadcnBadge variant="default" class="w-fit mb-2">{{ t('download.recommended') }}</ShadcnBadge>
              <ShadcnCardTitle>{{ t('download.macos.brew.title') }}</ShadcnCardTitle>
              <ShadcnCardDescription>{{ t('download.macos.brew.description') }}</ShadcnCardDescription>
            </ShadcnCardHeader>
            <ShadcnCardContent class="space-y-4">
              <template v-if="homebrew">
                <DocsCodeBlock language="bash" :code="homebrew.install" />
                <p class="text-sm text-muted-foreground">
                  {{ t('download.updateNote') }}
                  <code class="text-xs bg-muted px-1.5 py-0.5 rounded">{{ homebrew.update }}</code>
                </p>
              </template>
              <LoadError v-else-if="methodsFailed" @retry="reloadMethods()" />
              <p class="text-sm text-muted-foreground">{{ t('download.macos.unsigned') }}</p>
              <div class="pt-4 border-t border-border space-y-2">
                <p class="text-sm font-medium">{{ t('download.direct.title') }} · {{ versionLabel }}</p>
                <DownloadLinks :items="macosDownloads" :pending="currentPending" :has-release="!!currentRelease" :failed="currentFailed" />
              </div>
            </ShadcnCardContent>
          </ShadcnCard>
        </ShadcnTabsContent>

        <!-- Linux -->
        <ShadcnTabsContent value="linux" class="space-y-6">
          <template v-if="methodsFailed">
            <LoadError @retry="reloadMethods()" />
            <!-- The package cards carry these links, so without them they need their own place -->
            <ShadcnCard>
              <ShadcnCardHeader>
                <ShadcnCardTitle>{{ t('download.direct.title') }} · {{ versionLabel }}</ShadcnCardTitle>
              </ShadcnCardHeader>
              <ShadcnCardContent>
                <DownloadLinks
                  :items="[...linuxDeb, ...linuxRpm]"
                  :pending="currentPending"
                  :has-release="!!currentRelease"
                  :failed="currentFailed"
                />
              </ShadcnCardContent>
            </ShadcnCard>
          </template>

          <ShadcnCard v-for="method in linuxMethods" :key="method.id">
            <ShadcnCardHeader>
              <ShadcnBadge v-if="method.id === 'apt'" variant="default" class="w-fit mb-2">
                {{ t('download.recommended') }}
              </ShadcnBadge>
              <ShadcnCardTitle>{{ t(`installMethods.linux.${method.id}.title`) }}</ShadcnCardTitle>
              <ShadcnCardDescription>{{ t(`installMethods.linux.${method.id}.description`) }}</ShadcnCardDescription>
            </ShadcnCardHeader>
            <ShadcnCardContent class="space-y-4">
              <DocsCodeBlock language="bash" :code="method.commands.install" />
              <p class="text-sm text-muted-foreground">
                {{ t(`installMethods.linux.${method.id}.updateNote`) }}
                <code class="text-xs bg-muted px-1.5 py-0.5 rounded">{{ method.commands.update }}</code>
              </p>
              <div v-if="linuxMethodDownloads[method.id]" class="pt-4 border-t border-border space-y-2">
                <p class="text-sm font-medium">{{ t('download.direct.title') }} · {{ versionLabel }}</p>
                <DownloadLinks
                  :items="linuxMethodDownloads[method.id]!"
                  :pending="currentPending"
                  :has-release="!!currentRelease"
                  :failed="currentFailed"
                />
              </div>
            </ShadcnCardContent>
          </ShadcnCard>

          <ShadcnCard>
            <ShadcnCardHeader>
              <ShadcnCardTitle>AppImage</ShadcnCardTitle>
              <ShadcnCardDescription>{{ t('download.linux.appimageHint') }}</ShadcnCardDescription>
            </ShadcnCardHeader>
            <ShadcnCardContent class="space-y-4">
              <DocsCodeBlock language="bash" :code="appimageCmd" />
              <div class="pt-4 border-t border-border space-y-2">
                <p class="text-sm font-medium">{{ t('download.direct.title') }} · {{ versionLabel }}</p>
                <DownloadLinks :items="linuxAppImage" :pending="currentPending" :has-release="!!currentRelease" :failed="currentFailed" />
              </div>
            </ShadcnCardContent>
          </ShadcnCard>
        </ShadcnTabsContent>

        <!-- Windows -->
        <ShadcnTabsContent value="windows" class="space-y-6">
          <ShadcnCard>
            <ShadcnCardHeader>
              <ShadcnCardTitle>Windows</ShadcnCardTitle>
              <ShadcnCardDescription>{{ t('download.windows.direct') }} · {{ versionLabel }}</ShadcnCardDescription>
            </ShadcnCardHeader>
            <ShadcnCardContent class="space-y-4">
              <p class="text-sm text-muted-foreground">{{ t('download.windows.unsigned') }}</p>
              <DownloadLinks :items="windowsDownloads" :pending="currentPending" :has-release="!!currentRelease" :failed="currentFailed" />
            </ShadcnCardContent>
          </ShadcnCard>

          <ShadcnCard>
            <ShadcnCardHeader>
              <ShadcnCardTitle>winget</ShadcnCardTitle>
              <ShadcnCardDescription>{{ t('download.windows.winget') }}</ShadcnCardDescription>
            </ShadcnCardHeader>
            <ShadcnCardContent>
              <ShadcnBadge variant="secondary">{{ t('download.comingSoon') }}</ShadcnBadge>
            </ShadcnCardContent>
          </ShadcnCard>
        </ShadcnTabsContent>

        <!-- Mobile -->
        <ShadcnTabsContent value="mobile" class="space-y-6">
          <ShadcnCard>
            <ShadcnCardHeader>
              <div class="flex items-center gap-2">
                <Icon name="mdi:android" class="w-5 h-5" />
                <ShadcnCardTitle>Android</ShadcnCardTitle>
              </div>
              <ShadcnCardDescription>{{ t('download.mobileInfo.android') }} · {{ versionLabel }}</ShadcnCardDescription>
            </ShadcnCardHeader>
            <ShadcnCardContent>
              <DownloadLinks :items="androidDownloads" :pending="currentPending" :has-release="!!currentRelease" :failed="currentFailed" />
            </ShadcnCardContent>
          </ShadcnCard>

          <ShadcnCard>
            <ShadcnCardHeader>
              <div class="flex items-center gap-2">
                <Icon name="mdi:apple-ios" class="w-5 h-5" />
                <ShadcnCardTitle>iOS</ShadcnCardTitle>
              </div>
              <ShadcnCardDescription>{{ t('download.mobileInfo.ios') }}</ShadcnCardDescription>
            </ShadcnCardHeader>
            <ShadcnCardContent>
              <ShadcnBadge variant="secondary">{{ t('download.comingSoon') }}</ShadcnBadge>
            </ShadcnCardContent>
          </ShadcnCard>
        </ShadcnTabsContent>
      </ShadcnTabs>
    </section>

    <!-- System Requirements -->
    <section class="container mx-auto px-4 pb-16">
      <h2 class="text-2xl font-bold text-center mb-8">
        {{ t('download.requirements.title') }}
      </h2>
      <div class="max-w-2xl mx-auto">
        <ShadcnCard>
          <ShadcnCardContent class="pt-6">
            <div class="space-y-4">
              <div class="flex justify-between py-2 border-b border-border">
                <span class="font-medium">{{ t('download.requirements.desktop') }}</span>
                <span class="text-muted-foreground text-sm">Windows 10+, macOS 10.15+, Linux (glibc 2.39+)</span>
              </div>
              <div class="flex justify-between py-2 border-b border-border">
                <span class="font-medium">{{ t('download.requirements.mobile') }}</span>
                <span class="text-muted-foreground text-sm">Android 8.0+</span>
              </div>
              <div class="flex justify-between py-2 border-b border-border">
                <span class="font-medium">{{ t('download.requirements.ram') }}</span>
                <span class="text-muted-foreground text-sm">4 GB (8 GB {{ t('download.requirements.recommended') }})</span>
              </div>
              <div class="flex justify-between py-2 border-b border-border">
                <span class="font-medium">{{ t('download.requirements.disk') }}</span>
                <span class="text-muted-foreground text-sm">300 MB</span>
              </div>
              <div class="flex justify-between py-2">
                <span class="font-medium">{{ t('download.requirements.arch') }}</span>
                <span class="text-muted-foreground text-sm">x64, ARM64</span>
              </div>
            </div>
          </ShadcnCardContent>
        </ShadcnCard>
      </div>
    </section>
  </div>
</template>
