<script setup lang="ts">
import { Upload } from 'lucide-vue-next'
import { useDropZone } from '@vueuse/core'

defineProps<{
  /** Marks the zone after a refused bundle */
  invalid?: boolean
  /** Smaller paddings and type for sidebars */
  compact?: boolean
}>()

const emit = defineEmits<{ select: [file: File] }>()

const { t } = useI18n()

const zone = ref<HTMLElement>()
const input = ref<HTMLInputElement>()

const { isOverDropZone } = useDropZone(zone, {
  onDrop: (files) => {
    if (files?.[0]) emit('select', files[0])
  },
})

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files?.[0]) emit('select', target.files[0])
  // Choosing the same file again must fire `change` again
  target.value = ''
}
</script>

<template>
  <div
    ref="zone"
    role="button"
    tabindex="0"
    class="border-2 border-dashed rounded-lg text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    :class="[
      compact ? 'p-6' : 'p-12',
      isOverDropZone ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50',
      invalid ? 'border-destructive' : '',
    ]"
    @click="input?.click()"
    @keydown.enter.space.prevent="input?.click()"
  >
    <input
      ref="input"
      type="file"
      accept=".xt"
      class="hidden"
      @change="handleInput"
    />
    <Upload class="mx-auto text-muted-foreground" :class="compact ? 'h-8 w-8 mb-2' : 'h-12 w-12 mb-4'" />
    <p class="font-medium" :class="compact ? 'text-sm' : 'text-lg mb-1'">
      {{ t('developer.extensions.new.upload.dropzone') }}
    </p>
    <p class="text-muted-foreground" :class="compact ? 'text-xs mt-1' : 'text-sm'">
      {{ t('developer.extensions.new.upload.formats') }}
    </p>
  </div>
</template>
