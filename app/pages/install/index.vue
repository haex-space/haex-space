<script setup lang="ts">
import { ExternalLink, FlaskConical, Terminal } from 'lucide-vue-next'
import type { DownloadItem } from '~/components/DownloadLinks.vue'

const { t } = useI18n()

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

const { linux: linuxMethods } = useInstallMethods()

// Fetch latest stable release (via cached server API)
const { data: release, pending } = await useFetch<Release>('/api/releases/latest')

// Fetch latest nightly release
const nightlyRelease = ref<Release | null>(null)
const nightlyPending = ref(true)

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
  } catch (e) {
    console.error('Failed to fetch nightly releases:', e)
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

function formatSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${Number.parseFloat((bytes / k ** i).toFixed(1))} ${sizes[i]}`
}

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
        return { label: def.label, url: asset.browser_download_url, size: formatSize(asset.size) }
      }
    }
    return { label: def.label }
  })
}

const macosDownloads = computed(() => resolveDownloads([
  { label: 'macOS Apple Silicon (.dmg)', patterns: ['macos-aarch64.dmg', 'aarch64.dmg'] },
  { label: 'macOS Intel (.dmg)', patterns: ['macos-x86_64.dmg', 'x64.dmg'] },
]))

const linuxDownloads = computed(() => resolveDownloads([
  { label: 'AppImage (x64)', patterns: ['linux-x86_64.AppImage', 'amd64.AppImage'] },
  { label: 'Debian/Ubuntu (.deb)', patterns: ['linux-x86_64.deb', 'amd64.deb'] },
  { label: 'Fedora/RHEL (.rpm)', patterns: ['linux-x86_64.rpm', 'x86_64.rpm'] },
]))

const windowsDownloads = computed(() => resolveDownloads([
  { label: 'Windows Installer (.exe)', patterns: ['windows-x86_64.exe', 'x64-setup.exe'] },
  { label: 'Windows MSI (.msi)', patterns: ['windows-x86_64.msi', 'x64_en-US.msi'] },
]))

const androidDownloads = computed(() => resolveDownloads([
  { label: 'Android ARM64 (.apk)', patterns: ['-arm64.apk', '_universal.apk'] },
  { label: 'Android x86_64 (.apk)', patterns: ['-x86_64.apk'] },
]))

const brewCmd = `brew tap haex-space/vault
brew install --cask haex-vault`

const appimageCmd = `# Make executable and run — no install needed
chmod +x haexvault-*.AppImage
./haexvault-*.AppImage`

const versionLabel = computed(() => (activeTab.value === 'stable' ? `v${version.value}` : version.value))
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="container mx-auto px-4 py-16 text-center">
      <Badge variant="secondary" class="mb-4">
        {{ t('download.badge') }}
      </Badge>
      <h1 class="text-4xl md:text-5xl font-bold tracking-tight mb-4">
        {{ t('download.title') }}
      </h1>
      <p class="text-xl text-muted-foreground max-w-2xl mx-auto mb-6">
        {{ t('download.subtitle') }}
      </p>

      <!-- Release channel -->
      <div class="flex justify-center gap-2 mb-4">
        <Button
          :variant="activeTab === 'stable' ? 'default' : 'outline'"
          size="sm"
          @click="activeTab = 'stable'"
        >
          {{ t('download.stable') }}
        </Button>
        <Button
          :variant="activeTab === 'nightly' ? 'default' : 'outline'"
          size="sm"
          :disabled="!nightlyRelease"
          @click="activeTab = 'nightly'"
        >
          <FlaskConical class="w-4 h-4 mr-1" />
          {{ t('download.nightly') }}
        </Button>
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
        <div class="flex items-start gap-3 p-4 rounded-lg border border-yellow-500/50 bg-yellow-500/10 text-left">
          <FlaskConical class="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
          <div>
            <p class="font-medium text-yellow-600 dark:text-yellow-400">{{ t('download.nightlyWarning.title') }}</p>
            <p class="text-sm text-muted-foreground mt-1">{{ t('download.nightlyWarning.description') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Platforms -->
    <section class="container mx-auto px-4 pb-16">
      <Tabs v-model="platformTab" class="max-w-4xl mx-auto">
        <TabsList class="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
          <TabsTrigger value="macos">
            <Icon name="mdi:apple" class="w-4 h-4 mr-2" />
            macOS
          </TabsTrigger>
          <TabsTrigger value="linux">
            <Icon name="mdi:linux" class="w-4 h-4 mr-2" />
            Linux
          </TabsTrigger>
          <TabsTrigger value="windows">
            <Icon name="mdi:microsoft-windows" class="w-4 h-4 mr-2" />
            Windows
          </TabsTrigger>
          <TabsTrigger value="mobile">
            <Icon name="mdi:cellphone" class="w-4 h-4 mr-2" />
            {{ t('download.mobile') }}
          </TabsTrigger>
        </TabsList>

        <!-- macOS -->
        <TabsContent value="macos" class="space-y-6">
          <Card>
            <CardHeader>
              <Badge variant="default" class="w-fit mb-2">{{ t('download.recommended') }}</Badge>
              <CardTitle>{{ t('download.macos.brew.title') }}</CardTitle>
              <CardDescription>{{ t('download.macos.brew.description') }}</CardDescription>
            </CardHeader>
            <CardContent>
              <DocsCodeBlock language="bash" :code="brewCmd" />
              <p class="text-sm text-muted-foreground mt-4">
                {{ t('download.updateNote') }}
                <code class="text-xs bg-muted px-1.5 py-0.5 rounded">brew upgrade --cask haex-vault</code>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{{ t('download.direct.title') }}</CardTitle>
              <CardDescription>{{ t('download.macos.direct') }} · {{ versionLabel }}</CardDescription>
            </CardHeader>
            <CardContent>
              <DownloadLinks :items="macosDownloads" :pending="currentPending" :has-release="!!currentRelease" />
            </CardContent>
          </Card>
        </TabsContent>

        <!-- Linux -->
        <TabsContent value="linux" class="space-y-6">
          <Card>
            <CardHeader>
              <Badge variant="default" class="w-fit mb-2">{{ t('download.recommended') }}</Badge>
              <CardTitle class="flex items-center gap-2">
                <Terminal class="w-5 h-5" />
                {{ t('download.packageManager.title') }}
              </CardTitle>
              <CardDescription>{{ t('download.packageManager.description') }}</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs default-value="apt">
                <TabsList class="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
                  <TabsTrigger v-for="method in linuxMethods" :key="method.key" :value="method.key">
                    {{ method.tabLabel }}
                  </TabsTrigger>
                </TabsList>
                <TabsContent v-for="method in linuxMethods" :key="method.key" :value="method.key" class="space-y-3">
                  <p class="text-sm font-medium">{{ t(`${method.i18nBase}.title`) }}</p>
                  <p class="text-sm text-muted-foreground">{{ t(`${method.i18nBase}.description`) }}</p>
                  <DocsCodeBlock language="bash" :code="method.snippet" />
                  <p class="text-sm text-muted-foreground">
                    {{ t(`${method.i18nBase}.updateNote`) }}
                    <code class="text-xs bg-muted px-1.5 py-0.5 rounded">{{ method.updateCmd }}</code>
                  </p>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{{ t('download.direct.title') }}</CardTitle>
              <CardDescription>{{ t('download.linux.direct') }} · {{ versionLabel }}</CardDescription>
            </CardHeader>
            <CardContent class="space-y-4">
              <DownloadLinks :items="linuxDownloads" :pending="currentPending" :has-release="!!currentRelease" />
              <div>
                <p class="text-sm text-muted-foreground mb-2">{{ t('download.linux.appimageHint') }}</p>
                <DocsCodeBlock language="bash" :code="appimageCmd" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <!-- Windows -->
        <TabsContent value="windows" class="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{{ t('download.direct.title') }}</CardTitle>
              <CardDescription>{{ t('download.windows.direct') }} · {{ versionLabel }}</CardDescription>
            </CardHeader>
            <CardContent>
              <DownloadLinks :items="windowsDownloads" :pending="currentPending" :has-release="!!currentRelease" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>winget</CardTitle>
              <CardDescription>{{ t('download.windows.winget') }}</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="secondary">{{ t('download.comingSoon') }}</Badge>
            </CardContent>
          </Card>
        </TabsContent>

        <!-- Mobile -->
        <TabsContent value="mobile" class="space-y-6">
          <Card>
            <CardHeader>
              <div class="flex items-center gap-2">
                <Icon name="mdi:android" class="w-5 h-5" />
                <CardTitle>Android</CardTitle>
              </div>
              <CardDescription>{{ t('download.mobileInfo.android') }} · {{ versionLabel }}</CardDescription>
            </CardHeader>
            <CardContent>
              <DownloadLinks :items="androidDownloads" :pending="currentPending" :has-release="!!currentRelease" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div class="flex items-center gap-2">
                <Icon name="mdi:apple-ios" class="w-5 h-5" />
                <CardTitle>iOS</CardTitle>
              </div>
              <CardDescription>{{ t('download.mobileInfo.ios') }}</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="secondary">{{ t('download.comingSoon') }}</Badge>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </section>

    <!-- System Requirements -->
    <section class="container mx-auto px-4 pb-16">
      <h2 class="text-2xl font-bold text-center mb-8">
        {{ t('download.requirements.title') }}
      </h2>
      <div class="max-w-2xl mx-auto">
        <Card>
          <CardContent class="pt-6">
            <div class="space-y-4">
              <div class="flex justify-between py-2 border-b border-border">
                <span class="font-medium">{{ t('download.requirements.desktop') }}</span>
                <span class="text-muted-foreground text-sm">Windows 10+, macOS 11+, Linux (glibc 2.31+)</span>
              </div>
              <div class="flex justify-between py-2 border-b border-border">
                <span class="font-medium">{{ t('download.requirements.mobile') }}</span>
                <span class="text-muted-foreground text-sm">Android 8.0+, iOS 14.0+</span>
              </div>
              <div class="flex justify-between py-2 border-b border-border">
                <span class="font-medium">{{ t('download.requirements.ram') }}</span>
                <span class="text-muted-foreground text-sm">4 GB (8 GB {{ t('download.requirements.recommended') }})</span>
              </div>
              <div class="flex justify-between py-2 border-b border-border">
                <span class="font-medium">{{ t('download.requirements.disk') }}</span>
                <span class="text-muted-foreground text-sm">200 MB</span>
              </div>
              <div class="flex justify-between py-2">
                <span class="font-medium">{{ t('download.requirements.arch') }}</span>
                <span class="text-muted-foreground text-sm">x64, ARM64</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  </div>
</template>
