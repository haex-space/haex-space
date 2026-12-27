<script setup lang="ts">
import { Check, ChevronDown } from '@lucide/vue'
import { docsVersions, docsVersionState, readingBase } from '~/docs/versions'

/** Shows the version of the page and leads to the same page of another one, or to its start page. */
const { t } = useI18n()
const { version, page } = useDocs()
const router = useRouter()
const localePath = useLocalePath()

const paths = new Set(router.getRoutes().map((route) => route.path))

const entries = computed(() =>
  docsVersions.map(({ id, sdk }) => {
    const base = readingBase(id)
    const samePage = localePath(`${base}${page.value}`)
    return { id, sdk, state: docsVersionState(id), to: paths.has(samePage) ? samePage : localePath(base) }
  })
)
</script>

<template>
  <ShadcnDropdownMenu>
    <ShadcnDropdownMenuTrigger as-child>
      <ShadcnButton variant="outline" class="w-full justify-between" :title="t('docsLayout.switch')">
        <span class="flex items-center gap-2">
          {{ t('docsLayout.version', { version }) }}
          <ShadcnBadge variant="secondary">{{ t(`docsLayout.state.${docsVersionState(version)}`) }}</ShadcnBadge>
        </span>
        <ChevronDown class="h-4 w-4" />
      </ShadcnButton>
    </ShadcnDropdownMenuTrigger>
    <ShadcnDropdownMenuContent align="start" class="w-64">
      <ShadcnDropdownMenuItem v-for="entry in entries" :key="entry.id" as-child>
        <NuxtLink :to="entry.to" class="flex items-center gap-2 cursor-pointer">
          <span class="flex flex-col">
            <span class="font-medium">{{ t('docsLayout.version', { version: entry.id }) }}</span>
            <span class="text-xs text-muted-foreground">{{ t('docsLayout.sdk', { sdk: entry.sdk }) }}</span>
          </span>
          <ShadcnBadge variant="secondary" class="ml-auto">{{ t(`docsLayout.state.${entry.state}`) }}</ShadcnBadge>
          <Check :class="['h-4 w-4', entry.id !== version && 'invisible']" />
        </NuxtLink>
      </ShadcnDropdownMenuItem>
    </ShadcnDropdownMenuContent>
  </ShadcnDropdownMenu>
</template>
