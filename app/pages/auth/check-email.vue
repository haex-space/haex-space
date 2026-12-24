<script setup lang="ts">
import { Mail } from '@lucide/vue'

definePageMeta({
  layout: 'auth',
})

const { t } = useI18n()

useSeoMeta({
  title: () => `${t('auth.checkEmail.title')} - haex.space`,
  description: () => t('auth.checkEmail.subtitle'),
})
</script>

<template>
  <ShadcnCard class="w-full max-w-md text-center">
    <ShadcnCardHeader>
      <div class="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
        <Mail class="w-8 h-8 text-primary" />
      </div>
      <ShadcnCardTitle class="text-2xl">{{ t('auth.checkEmail.title') }}</ShadcnCardTitle>
      <ShadcnCardDescription>
        {{ t('auth.checkEmail.subtitle') }}
      </ShadcnCardDescription>
    </ShadcnCardHeader>
    <ShadcnCardContent class="space-y-4">
      <p class="text-sm text-muted-foreground">
        {{ t('auth.checkEmail.description') }}
      </p>
      <div class="pt-4">
        <ShadcnButton as-child variant="outline" class="w-full">
          <NuxtLinkLocale to="/auth/login">
            {{ t('auth.checkEmail.backToLogin') }}
          </NuxtLinkLocale>
        </ShadcnButton>
      </div>
    </ShadcnCardContent>
  </ShadcnCard>
</template>
