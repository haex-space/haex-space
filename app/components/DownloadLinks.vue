<script setup lang="ts">
import { Download } from '@lucide/vue'

export interface DownloadItem {
  label: string
  /** undefined when the release has no matching asset */
  url?: string
  size?: string
}

defineProps<{
  items: DownloadItem[]
  pending: boolean
  hasRelease: boolean
  /** The release could not be loaded, so it is unknown whether there is one */
  failed?: boolean
}>()

const { t } = useI18n()
</script>

<template>
  <div class="space-y-2">
    <template v-if="pending">
      <div v-for="i in Math.max(items.length, 1)" :key="i" class="h-12 rounded-lg bg-muted animate-pulse" />
    </template>
    <div v-else-if="!hasRelease" class="p-3 rounded-lg border border-dashed border-border text-center">
      <span class="text-sm text-muted-foreground">{{ t(failed ? 'common.loadFailed' : 'download.noRelease') }}</span>
    </div>
    <template v-else>
      <template v-for="item in items" :key="item.label">
        <a
          v-if="item.url"
          :href="item.url"
          class="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-muted/50 transition-colors group"
        >
          <div>
            <span class="text-sm font-medium">{{ item.label }}</span>
            <span v-if="item.size" class="text-xs text-muted-foreground ml-2">{{ item.size }}</span>
          </div>
          <Download class="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
        </a>
        <div
          v-else
          class="flex items-center justify-between p-3 rounded-lg border border-dashed border-border opacity-60"
        >
          <span class="text-sm font-medium">{{ item.label }}</span>
          <span class="text-xs text-muted-foreground">{{ t('download.assetMissing') }}</span>
        </div>
      </template>
    </template>
  </div>
</template>
