<script setup lang="ts">
/** Stands where content would be when loading it failed */
defineEmits<{ retry: [] }>()

const { t } = useI18n()
</script>

<template>
  <ShadcnAlert variant="warning" :title="t('common.loadFailed')">
    <ShadcnButton variant="outline" size="sm" class="mt-2" @click="$emit('retry')">
      {{ t('common.retry') }}
    </ShadcnButton>
  </ShadcnAlert>
</template>
