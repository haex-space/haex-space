<script setup lang="ts">
import { EllipsisVertical } from '@lucide/vue'

/** The header links on screens too narrow to show them side by side */
const { t } = useI18n()
</script>

<template>
  <ShadcnDropdownMenu>
    <ShadcnDropdownMenuTrigger as-child>
      <ShadcnButton variant="ghost" size="icon" class="md:hidden">
        <EllipsisVertical class="h-4 w-4" />
        <span class="sr-only">{{ t('common.menu') }}</span>
      </ShadcnButton>
    </ShadcnDropdownMenuTrigger>
    <ShadcnDropdownMenuContent align="end">
      <ShadcnDropdownMenuLabel>{{ t('common.download') }}</ShadcnDropdownMenuLabel>
      <ShadcnDropdownMenuItem as-child>
        <NuxtLinkLocale to="/install">{{ t('common.downloadVault') }}</NuxtLinkLocale>
      </ShadcnDropdownMenuItem>
      <ShadcnDropdownMenuItem as-child>
        <NuxtLinkLocale to="/download/haex-pass">{{ t('common.downloadPass') }}</NuxtLinkLocale>
      </ShadcnDropdownMenuItem>
      <ShadcnDropdownMenuSeparator />
      <ShadcnDropdownMenuItem as-child>
        <NuxtLinkLocale to="/marketplace">{{ t('common.marketplace') }}</NuxtLinkLocale>
      </ShadcnDropdownMenuItem>
      <ShadcnDropdownMenuItem as-child>
        <NuxtLinkLocale to="/docs">{{ t('common.docs') }}</NuxtLinkLocale>
      </ShadcnDropdownMenuItem>
    </ShadcnDropdownMenuContent>
  </ShadcnDropdownMenu>
</template>
