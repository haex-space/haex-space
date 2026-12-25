<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Loader2 } from '@lucide/vue'
import { useMarketplaceStore } from '~/stores/marketplace'

definePageMeta({
  layout: 'auth',
})

const { t } = useI18n()
const localePath = useLocalePath()
const marketplaceStore = useMarketplaceStore()
const passwordLabels = usePasswordLabels()

useSeoMeta({
  title: () => `${t('auth.register.title')} - haex.space`,
  description: () => t('auth.register.subtitle'),
})

const form = reactive({
  email: '',
  password: '',
  confirmPassword: '',
  loading: false,
  error: '',
})

const turnstileToken = ref<string>('')
const turnstileRef = ref()

async function handleRegister() {
  if (!turnstileToken.value) {
    form.error = t('auth.register.errors.captchaRequired')
    return
  }

  if (form.password !== form.confirmPassword) {
    form.error = t('auth.register.errors.passwordMismatch')
    return
  }

  if (form.password.length < 8) {
    form.error = t('auth.register.errors.passwordTooShort')
    return
  }

  form.loading = true
  form.error = ''

  try {
    await marketplaceStore.signUp(form.email, form.password, localePath('/auth/confirm'), turnstileToken.value)
    await navigateTo(localePath('/auth/check-email'))
  } catch (e: unknown) {
    toast.error(t('auth.register.errors.failed'), { description: errorMessage(e) })
    // The token was used up by this attempt
    turnstileToken.value = ''
    turnstileRef.value?.reset()
  } finally {
    form.loading = false
  }
}
</script>

<template>
  <ShadcnCard class="w-full max-w-md">
    <ShadcnCardHeader class="text-center">
      <ShadcnCardTitle class="text-2xl">{{ t('auth.register.title') }}</ShadcnCardTitle>
      <ShadcnCardDescription>
        {{ t('auth.register.subtitle') }}
      </ShadcnCardDescription>
    </ShadcnCardHeader>
    <ShadcnCardContent>
      <p class="text-sm text-muted-foreground mb-4">
        {{ t('auth.register.marketplaceDescription') }}
      </p>
      <form class="space-y-4" @submit.prevent="handleRegister">
        <div class="space-y-2">
          <ShadcnLabel for="email">{{ t('auth.register.email') }}</ShadcnLabel>
          <ShadcnInput
            id="email"
            v-model="form.email"
            type="email"
            :placeholder="t('auth.register.emailPlaceholder')"
            required
            :disabled="form.loading"
          />
        </div>
        <div class="space-y-2">
          <ShadcnLabel for="password">{{ t('auth.register.password') }}</ShadcnLabel>
          <UiInputPassword
            id="password"
            v-model="form.password"
            :labels="passwordLabels"
            :placeholder="t('auth.register.passwordPlaceholder')"
            required
            :disabled="form.loading"
          />
        </div>
        <div class="space-y-2">
          <ShadcnLabel for="confirmPassword">{{ t('auth.register.confirmPassword') }}</ShadcnLabel>
          <UiInputPassword
            id="confirmPassword"
            v-model="form.confirmPassword"
            :labels="passwordLabels"
            :placeholder="t('auth.register.confirmPasswordPlaceholder')"
            required
            :disabled="form.loading"
          />
        </div>

        <p v-if="form.error" class="text-sm text-destructive">
          {{ form.error }}
        </p>

        <ShadcnButton type="submit" class="w-full" :disabled="form.loading || !turnstileToken">
          <Loader2 v-if="form.loading" class="w-4 h-4 mr-2 animate-spin" />
          {{ t('auth.register.submit') }}
        </ShadcnButton>
      </form>

      <div class="mt-6 text-center text-sm text-muted-foreground">
        {{ t('auth.register.hasAccount') }}
        <NuxtLinkLocale to="/auth/login" class="text-primary hover:underline">
          {{ t('auth.register.signIn') }}
        </NuxtLinkLocale>
      </div>

      <ClientOnly>
        <div class="mt-4 flex justify-center">
          <NuxtTurnstile ref="turnstileRef" v-model="turnstileToken" />
        </div>
      </ClientOnly>
    </ShadcnCardContent>
  </ShadcnCard>
</template>
