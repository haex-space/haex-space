<script setup lang="ts">
/** A link inside the documentation, written as `/docs/…`; it stays in the version of the page. */
defineProps<{ to: string }>()

const { link } = useDocs()
</script>

<template>
  <NuxtLinkLocale :to="link(to)">
    <slot />
  </NuxtLinkLocale>
</template>
