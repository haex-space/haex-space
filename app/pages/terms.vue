<script setup lang="ts">
const { t } = useI18n()

useSeoMeta({
  title: () => `${t('common.terms')} - haex.space`,
})
</script>

<template>
  <LegalArticle>
    <h1>{{ t('common.terms') }}</h1>
    <p class="text-muted-foreground">{{ t('download.comingSoon') }}</p>
  </LegalArticle>
</template>
