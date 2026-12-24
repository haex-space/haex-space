<script setup lang="ts">
defineProps<{
  type: 'info' | 'warning' | 'danger'
  title?: string
}>()

const typeClasses = {
  info: 'bg-tertiary/10 border-tertiary/40 text-foreground',
  warning: 'bg-warning/10 border-warning/40 text-foreground',
  danger: 'bg-destructive/10 border-destructive/20 text-destructive'
}
</script>

<template>
  <div :class="['rounded-lg border p-4', typeClasses[type]]">
    <p class="text-sm">
      <strong v-if="title" class="mr-1">{{ title }}:</strong>
      <slot />
    </p>
  </div>
</template>
