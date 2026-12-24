<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Languages, Moon, Sun, Monitor, Check, LogOut, User, ChevronDown, Store } from '@lucide/vue'
import { useMarketplaceStore } from '~/stores/marketplace'

const { t, locale, locales, setLocale } = useI18n()
const colorMode = useColorMode()
const localePath = useLocalePath()
const marketplaceStore = useMarketplaceStore()

// Initialize marketplace store on client
onMounted(() => {
  marketplaceStore.init()
})

const availableLocales = computed(() =>
  (locales.value as Array<{ code: string; name: string }>).map(l => ({
    code: l.code,
    name: l.name
  }))
)

function setTheme(theme: 'light' | 'dark' | 'system') {
  colorMode.preference = theme
}

const themeIcon = computed(() => {
  if (colorMode.preference === 'dark') return Moon
  if (colorMode.preference === 'light') return Sun
  return Monitor
})

async function handleMarketplaceLogout() {
  try {
    await marketplaceStore.signOut()
  } catch (error) {
    toast.error(t('common.logoutFailed'), { description: errorMessage(error) })
    return
  }
  await navigateTo(localePath('/marketplace'))
}
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <!-- Navigation -->
    <header class="border-b border-border sticky top-0 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 z-50">
      <nav class="container mx-auto px-4 h-16 flex items-center justify-between">
        <div class="flex items-center gap-8">
          <NuxtLinkLocale to="/" class="flex items-center gap-2">
            <img src="/logo.png" alt="haex.space" class="h-8 w-auto" />
          </NuxtLinkLocale>
          <div class="hidden md:flex items-center gap-6">
            <ShadcnDropdownMenu>
              <ShadcnDropdownMenuTrigger class="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors">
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
              class="text-muted-foreground hover:text-foreground transition-colors"
              active-class="!text-foreground font-medium"
            >
              {{ t('common.marketplace') }}
            </NuxtLinkLocale>
            <NuxtLinkLocale
              to="/docs"
              class="text-muted-foreground hover:text-foreground transition-colors"
              active-class="!text-foreground font-medium"
            >
              {{ t('common.docs') }}
            </NuxtLinkLocale>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <!-- Language Switcher -->
          <ShadcnDropdownMenu>
            <ShadcnDropdownMenuTrigger as-child>
              <ShadcnButton variant="ghost" size="icon">
                <Languages class="h-4 w-4" />
                <span class="sr-only">{{ t('common.language') }}</span>
              </ShadcnButton>
            </ShadcnDropdownMenuTrigger>
            <ShadcnDropdownMenuContent align="end">
              <ShadcnDropdownMenuLabel>{{ t('common.language') }}</ShadcnDropdownMenuLabel>
              <ShadcnDropdownMenuSeparator />
              <ShadcnDropdownMenuItem
                v-for="loc in availableLocales"
                :key="loc.code"
                class="flex items-center justify-between"
                @click="setLocale(loc.code as 'en' | 'de')"
              >
                {{ loc.name }}
                <Check v-if="locale === loc.code" class="h-4 w-4 ml-2" />
              </ShadcnDropdownMenuItem>
            </ShadcnDropdownMenuContent>
          </ShadcnDropdownMenu>

          <!-- Theme Switcher -->
          <ShadcnDropdownMenu>
            <ShadcnDropdownMenuTrigger as-child>
              <ShadcnButton variant="ghost" size="icon">
                <component :is="themeIcon" class="h-4 w-4" />
                <span class="sr-only">{{ t('common.theme') }}</span>
              </ShadcnButton>
            </ShadcnDropdownMenuTrigger>
            <ShadcnDropdownMenuContent align="end">
              <ShadcnDropdownMenuLabel>{{ t('common.theme') }}</ShadcnDropdownMenuLabel>
              <ShadcnDropdownMenuSeparator />
              <ShadcnDropdownMenuItem class="flex items-center justify-between" @click="setTheme('light')">
                <span class="flex items-center gap-2">
                  <Sun class="h-4 w-4" />
                  {{ t('common.themeLight') }}
                </span>
                <Check v-if="colorMode.preference === 'light'" class="h-4 w-4 ml-2" />
              </ShadcnDropdownMenuItem>
              <ShadcnDropdownMenuItem class="flex items-center justify-between" @click="setTheme('dark')">
                <span class="flex items-center gap-2">
                  <Moon class="h-4 w-4" />
                  {{ t('common.themeDark') }}
                </span>
                <Check v-if="colorMode.preference === 'dark'" class="h-4 w-4 ml-2" />
              </ShadcnDropdownMenuItem>
              <ShadcnDropdownMenuItem class="flex items-center justify-between" @click="setTheme('system')">
                <span class="flex items-center gap-2">
                  <Monitor class="h-4 w-4" />
                  {{ t('common.themeSystem') }}
                </span>
                <Check v-if="colorMode.preference === 'system'" class="h-4 w-4 ml-2" />
              </ShadcnDropdownMenuItem>
            </ShadcnDropdownMenuContent>
          </ShadcnDropdownMenu>

          <!-- Header Actions Slot (default: marketplace login/logout) -->
          <slot name="header-actions">
            <template v-if="marketplaceStore.isAuthenticated">
              <ShadcnDropdownMenu>
                <ShadcnDropdownMenuTrigger as-child>
                  <ShadcnButton variant="ghost" size="icon">
                    <Store class="h-4 w-4" />
                    <span class="sr-only">{{ t('common.account') }}</span>
                  </ShadcnButton>
                </ShadcnDropdownMenuTrigger>
                <ShadcnDropdownMenuContent align="end">
                  <ShadcnDropdownMenuLabel>{{ marketplaceStore.user?.email }}</ShadcnDropdownMenuLabel>
                  <ShadcnDropdownMenuSeparator />
                  <ShadcnDropdownMenuItem as-child>
                    <NuxtLinkLocale to="/developer" class="flex items-center gap-2 cursor-pointer">
                      <User class="h-4 w-4" />
                      {{ t('common.developerDashboard') }}
                    </NuxtLinkLocale>
                  </ShadcnDropdownMenuItem>
                  <ShadcnDropdownMenuSeparator />
                  <ShadcnDropdownMenuItem class="flex items-center gap-2 cursor-pointer text-destructive" @click="handleMarketplaceLogout">
                    <LogOut class="h-4 w-4" />
                    {{ t('common.logout') }}
                  </ShadcnDropdownMenuItem>
                </ShadcnDropdownMenuContent>
              </ShadcnDropdownMenu>
            </template>
            <template v-else>
              <ShadcnButton as-child variant="outline">
                <NuxtLinkLocale to="/auth/login">{{ t('common.login') }}</NuxtLinkLocale>
              </ShadcnButton>
            </template>
          </slot>
        </div>
      </nav>
    </header>

    <!-- Content -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="border-t border-border">
      <div class="container mx-auto px-4 py-8">
        <div class="flex flex-col md:flex-row justify-between items-center gap-4">
          <p class="text-sm text-muted-foreground">
            &copy; {{ new Date().getFullYear() }} haex.space. {{ t('common.allRightsReserved') }}
          </p>
          <div class="flex gap-6 text-sm text-muted-foreground">
            <NuxtLinkLocale to="/privacy" class="hover:text-foreground transition-colors">
              {{ t('common.privacy') }}
            </NuxtLinkLocale>
            <NuxtLinkLocale to="/terms" class="hover:text-foreground transition-colors">
              {{ t('common.terms') }}
            </NuxtLinkLocale>
            <NuxtLinkLocale to="/impressum" class="hover:text-foreground transition-colors">
              {{ t('common.imprint') }}
            </NuxtLinkLocale>
            <NuxtLinkLocale to="/account-deletion" class="hover:text-foreground transition-colors">
              {{ t('common.accountDeletion') }}
            </NuxtLinkLocale>
            <a href="https://github.com/haex-space" target="_blank" class="hover:text-foreground transition-colors">
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>
