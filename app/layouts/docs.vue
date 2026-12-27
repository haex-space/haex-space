<script setup lang="ts">
import { Database, Code, ExternalLink, ChevronRight, Menu, X, ChevronDown, TestTube2 } from '@lucide/vue'
import { currentVersion, docsVersionState } from '~/docs/versions'

const { t } = useI18n()
const { t: versionText, version, page, content, link } = useDocs()
const route = useRoute()
const router = useRouter()
const localePath = useLocalePath()

// Unreleased and outdated versions carry a notice and stay out of search engines, so that a search leads to the
// current one. Its permanent address (/docs/3.2/…) names the address without a version as the original.
const versionState = computed(() => docsVersionState(version.value))
useHead({
  meta: () => (versionState.value === 'current' ? [] : [{ name: 'robots', content: 'noindex' }]),
  link: () =>
    versionState.value === 'current'
      ? [{ rel: 'canonical', href: `https://haex.space${localePath(`/docs${page.value}`)}` }]
      : [],
})

// Mobile sidebar state
const leftSidebarOpen = ref(false)
const rightSidebarOpen = ref(false)

// Track active section for highlighting in TOC
const activeSection = ref('')
// Flag to prevent double-scrolling when we set the hash ourselves
const isScrolling = ref(false)

// Reference to main content for scroll reset
const mainContent = ref<HTMLElement | null>(null)

// Close sidebars and reset scroll when route changes
watch(() => route.path, () => {
  leftSidebarOpen.value = false
  rightSidebarOpen.value = false
  activeSection.value = ''
  // Reset scroll position to top
  if (mainContent.value) {
    mainContent.value.scrollTop = 0
  }
})

// Scroll to hash on initial load and hash changes
onMounted(() => {
  if (route.hash) {
    nextTick(() => {
      scrollToHash(route.hash)
    })
  }
})

watch(() => route.hash, (newHash) => {
  if (newHash && !isScrolling.value) {
    scrollToHash(newHash)
  }
})

function scrollToHash(hash: string) {
  const id = hash.replace('#', '')
  const element = document.getElementById(id)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    activeSection.value = id
  }
}

// The navigation belongs to the version of the page
const docsNavigation = computed(() => content.value.navigation)

// Get current page's table of contents from the page component
const tableOfContents = useState<Array<{ id: string; title: string; level?: number }>>('docs-toc', () => [])

// Check if current nav item is active
function isActive(href: string) {
  return route.path === localePath(link(href))
}

// Smooth scroll to section and update URL hash
function scrollToSection(id: string) {
  const element = document.getElementById(id)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    activeSection.value = id
    // Update URL hash without triggering scroll (we already scrolled)
    isScrolling.value = true
    router.replace({ hash: `#${id}` })
    nextTick(() => {
      isScrolling.value = false
    })
    rightSidebarOpen.value = false
  }
}
</script>

<template>
  <div class="h-screen flex flex-col overflow-hidden">
    <!-- Navigation Header -->
    <header class="border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 z-50 shrink-0">
      <nav class="container mx-auto px-4 h-16 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <!-- Mobile menu buttons -->
          <ShadcnButton
            variant="ghost"
            size="icon"
            class="lg:hidden -ml-2"
            :aria-label="t('docsLayout.navigation')"
            :aria-expanded="leftSidebarOpen"
            @click="leftSidebarOpen = !leftSidebarOpen"
          >
            <Menu class="w-5 h-5" />
          </ShadcnButton>

          <NuxtLinkLocale to="/" class="flex items-center gap-2">
            <img src="/logo.png" alt="haex.space" class="h-8 w-auto" />
          </NuxtLinkLocale>

          <div class="hidden md:flex items-center gap-1 text-sm text-muted-foreground">
            <ChevronRight class="w-4 h-4" />
            <span class="font-medium text-foreground">{{ t('docsLayout.title') }}</span>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div class="hidden md:flex items-center gap-6">
            <ShadcnDropdownMenu>
              <ShadcnDropdownMenuTrigger class="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
                {{ t('common.download') }}
                <ChevronDown class="h-3 w-3" />
              </ShadcnDropdownMenuTrigger>
              <ShadcnDropdownMenuContent align="start">
                <ShadcnDropdownMenuItem as-child>
                  <NuxtLinkLocale to="/install" class="flex flex-col items-start cursor-pointer">
                    <span class="font-medium">{{ t('common.downloadVault') }}</span>
                    <span class="text-xs text-muted-foreground">{{ t('common.downloadVaultDesc') }}</span>
                  </NuxtLinkLocale>
                </ShadcnDropdownMenuItem>
                <ShadcnDropdownMenuItem as-child>
                  <NuxtLinkLocale to="/download/haex-pass" class="flex flex-col items-start cursor-pointer">
                    <span class="font-medium">{{ t('common.downloadPass') }}</span>
                    <span class="text-xs text-muted-foreground">{{ t('common.downloadPassDesc') }}</span>
                  </NuxtLinkLocale>
                </ShadcnDropdownMenuItem>
              </ShadcnDropdownMenuContent>
            </ShadcnDropdownMenu>
            <NuxtLinkLocale
              to="/marketplace"
              class="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {{ t('common.marketplace') }}
            </NuxtLinkLocale>
          </div>

          <a
            href="https://github.com/haex-space/vault-sdk"
            target="_blank"
            class="hidden sm:flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            GitHub
            <ExternalLink class="w-3.5 h-3.5" />
          </a>

          <!-- Mobile TOC button -->
          <ClientOnly>
            <ShadcnButton
              v-if="tableOfContents.length > 0"
              variant="ghost"
              class="lg:hidden"
              :aria-expanded="rightSidebarOpen"
              @click="rightSidebarOpen = !rightSidebarOpen"
            >
              {{ t('docsLayout.onThisPage') }}
            </ShadcnButton>
          </ClientOnly>

          <MobileNav />
        </div>
      </nav>
    </header>

    <!-- Main layout with fixed sidebars -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Mobile overlay. A sibling of the sidebars, not a child: their
           transform would make them the containing block of a fixed child,
           and the overlay would only cover the sidebar itself. -->
      <div
        v-if="leftSidebarOpen || rightSidebarOpen"
        class="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm lg:hidden"
        @click="leftSidebarOpen = rightSidebarOpen = false"
      />

      <!-- Left Sidebar - Page Navigation (fixed) -->
      <aside
        :class="[
          'fixed inset-y-0 left-0 z-40 w-72 bg-background border-r border-border transform transition-[translate,visibility] duration-200 ease-in-out lg:relative lg:translate-x-0 lg:shrink-0',
          leftSidebarOpen ? 'translate-x-0' : '-translate-x-full invisible lg:visible'
        ]"
      >
        <div class="h-full overflow-y-auto py-6 px-4">
          <!-- Mobile close button -->
          <div class="flex items-center justify-between mb-6 lg:hidden">
            <span class="font-semibold">{{ t('docsLayout.navigation') }}</span>
            <ShadcnButton variant="ghost" size="icon-sm" :aria-label="t('common.close')" @click="leftSidebarOpen = false">
              <X class="w-5 h-5" />
            </ShadcnButton>
          </div>

          <div class="mb-8">
            <DocsVersionSwitcher />
          </div>

          <nav class="space-y-8">
            <div v-for="section in docsNavigation" :key="section.title">
              <h3 class="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-3 px-3">
                {{ versionText(section.title) }}
              </h3>
              <ul class="space-y-1">
                <li v-for="item in section.items" :key="item.href">
                  <DocsLink
                    :to="item.href"
                    :class="[
                      'flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors',
                      isActive(item.href)
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    ]"
                  >
                    <component :is="item.icon" class="w-4 h-4 shrink-0" />
                    {{ versionText(item.title) }}
                  </DocsLink>
                </li>
              </ul>
            </div>
          </nav>

          <!-- External Links -->
          <div class="mt-8 pt-8 border-t border-border">
            <h3 class="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-3 px-3">
              {{ t('docsLayout.resources') }}
            </h3>
            <ul class="space-y-1">
              <li>
                <a
                  href="https://github.com/haex-space/vault-sdk"
                  target="_blank"
                  class="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  <Code class="w-4 h-4" />
                  {{ t('docsLayout.sdkRepository') }}
                  <ExternalLink class="w-3 h-3 ml-auto" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/haex-space/haex-vault"
                  target="_blank"
                  class="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  <Database class="w-4 h-4" />
                  {{ t('docsLayout.vaultRepository') }}
                  <ExternalLink class="w-3 h-3 ml-auto" />
                </a>
              </li>
              <li>
                <NuxtLinkLocale
                  to="/e2e-artifacts"
                  class="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  <TestTube2 class="w-4 h-4" />
                  {{ t('docsLayout.e2eArtifacts') }}
                </NuxtLinkLocale>
              </li>
            </ul>
          </div>
        </div>
      </aside>

      <!-- Main Content (scrollable) -->
      <main ref="mainContent" class="flex-1 min-w-0 overflow-y-auto">
        <div class="max-w-4xl mx-auto px-6 py-12">
          <DocsAlert v-if="versionState !== 'current'" type="info" class="mb-8">
            {{ t(`docsLayout.notice.${versionState}`, { version }) }}
            <NuxtLinkLocale to="/docs" class="font-medium text-primary hover:underline">
              {{ t('docsLayout.notice.link', { version: currentVersion }) }}
            </NuxtLinkLocale>
          </DocsAlert>
          <slot />
        </div>
      </main>

      <!-- Right Sidebar - Table of Contents (fixed) -->
      <aside
        v-if="tableOfContents.length > 0"
        :class="[
          'fixed inset-y-0 right-0 z-40 w-64 bg-background border-l border-border transform transition-[translate,visibility] duration-200 ease-in-out lg:relative lg:translate-x-0 lg:shrink-0',
          rightSidebarOpen ? 'translate-x-0' : 'translate-x-full invisible lg:visible'
        ]"
      >
        <div class="h-full overflow-y-auto py-6 px-4">
          <!-- Mobile close button -->
          <div class="flex items-center justify-between mb-6 lg:hidden">
            <span class="font-semibold">{{ t('docsLayout.onThisPage') }}</span>
            <ShadcnButton variant="ghost" size="icon-sm" :aria-label="t('common.close')" @click="rightSidebarOpen = false">
              <X class="w-5 h-5" />
            </ShadcnButton>
          </div>

          <div>
            <h3 class="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-4 hidden lg:block">
              {{ t('docsLayout.onThisPage') }}
            </h3>
            <nav class="space-y-1">
              <a
                v-for="item in tableOfContents"
                :key="item.id"
                :href="`#${item.id}`"
                :class="[
                  'block py-1.5 text-sm rounded transition-colors hover:text-foreground',
                  item.level === 2 ? 'pl-0' : 'pl-4',
                  activeSection === item.id || route.hash === `#${item.id}`
                    ? 'text-primary font-medium'
                    : 'text-muted-foreground'
                ]"
                @click.prevent="scrollToSection(item.id)"
              >
                {{ item.title }}
              </a>
            </nav>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
