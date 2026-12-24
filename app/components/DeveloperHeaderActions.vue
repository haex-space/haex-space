<script setup lang="ts">
import { toast } from 'vue-sonner'
import { User, LogOut, Settings } from '@lucide/vue'
import { useMarketplaceStore } from '~/stores/marketplace'

const { t } = useI18n()
const localePath = useLocalePath()
const store = useMarketplaceStore()

async function handleLogout() {
  try {
    await store.signOut()
  } catch (error) {
    toast.error(t('common.logoutFailed'), { description: errorMessage(error) })
    return
  }
  await navigateTo(localePath('/auth/login'))
}
</script>

<template>
  <ShadcnDropdownMenu v-if="store.isAuthenticated">
    <ShadcnDropdownMenuTrigger as-child>
      <ShadcnButton variant="outline" size="sm" class="gap-2">
        <User class="h-4 w-4" />
        <span class="hidden sm:inline-block max-w-32 truncate">
          {{ store.user?.email }}
        </span>
      </ShadcnButton>
    </ShadcnDropdownMenuTrigger>
    <ShadcnDropdownMenuContent align="end" class="w-56">
      <ShadcnDropdownMenuLabel>
        {{ store.user?.email }}
      </ShadcnDropdownMenuLabel>
      <ShadcnDropdownMenuSeparator />
      <ShadcnDropdownMenuItem as-child>
        <NuxtLinkLocale to="/developer" class="flex items-center gap-2 cursor-pointer">
          <User class="h-4 w-4" />
          Dashboard
        </NuxtLinkLocale>
      </ShadcnDropdownMenuItem>
      <ShadcnDropdownMenuItem as-child>
        <NuxtLinkLocale to="/developer/settings" class="flex items-center gap-2 cursor-pointer">
          <Settings class="h-4 w-4" />
          {{ t('developer.nav.settings') }}
        </NuxtLinkLocale>
      </ShadcnDropdownMenuItem>
      <ShadcnDropdownMenuSeparator />
      <ShadcnDropdownMenuItem @click="handleLogout" class="text-destructive focus:text-destructive cursor-pointer">
        <LogOut class="h-4 w-4 mr-2" />
        {{ t('developer.nav.logout') }}
      </ShadcnDropdownMenuItem>
    </ShadcnDropdownMenuContent>
  </ShadcnDropdownMenu>
</template>
