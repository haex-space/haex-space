<script setup lang="ts">
const colorMode = useColorMode();
const { t } = useI18n();
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ClientOnly>
    <ShadcnSonnerToaster
      :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
      close-button
      :container-aria-label="t('common.notifications')"
      :toast-options="{ closeButtonAriaLabel: t('common.close') }"
    />
  </ClientOnly>
</template>
