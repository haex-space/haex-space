<script setup lang="ts">
import { CheckCircle, XCircle, Loader2 } from '@lucide/vue'
import { useMarketplaceStore } from '~/stores/marketplace'

definePageMeta({
  layout: 'auth',
})

const { t } = useI18n()
const localePath = useLocalePath()
const marketplaceStore = useMarketplaceStore()

useSeoMeta({
  title: () => `${t('auth.confirm.loading.title')} - haex.space`,
  description: () => t('auth.confirm.loading.subtitle'),
})

const status = ref<'loading' | 'success' | 'error'>('loading')
const errorMessage = ref('')

onMounted(async () => {
  await marketplaceStore.init()
  const supabase = marketplaceStore.client

  if (!supabase) {
    status.value = 'error'
    errorMessage.value = t('auth.confirm.errors.failed')
    return
  }

  const hashParams = new URLSearchParams(window.location.hash.substring(1))
  const accessToken = hashParams.get('access_token')
  const refreshToken = hashParams.get('refresh_token')
  const type = hashParams.get('type')

  if (accessToken && refreshToken && type === 'signup') {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    })

    if (error) {
      status.value = 'error'
      errorMessage.value = error.message || t('auth.confirm.errors.failed')
    } else {
      status.value = 'success'
      setTimeout(() => {
        navigateTo(localePath('/developer'))
      }, 2000)
    }
  } else if (marketplaceStore.isAuthenticated) {
    status.value = 'success'
    setTimeout(() => {
      navigateTo(localePath('/developer'))
    }, 2000)
  } else {
    status.value = 'error'
    errorMessage.value = t('auth.confirm.errors.noSession')
  }
})
</script>

<template>
  <ShadcnCard class="w-full max-w-md text-center">
    <ShadcnCardHeader>
      <template v-if="status === 'loading'">
        <div class="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <Loader2 class="w-8 h-8 text-muted-foreground animate-spin" />
        </div>
        <ShadcnCardTitle class="text-2xl">{{ t('auth.confirm.loading.title') }}</ShadcnCardTitle>
        <ShadcnCardDescription>
          {{ t('auth.confirm.loading.subtitle') }}
        </ShadcnCardDescription>
      </template>

      <template v-else-if="status === 'success'">
        <div class="mx-auto w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mb-4">
          <CheckCircle class="w-8 h-8 text-success" />
        </div>
        <ShadcnCardTitle class="text-2xl">{{ t('auth.confirm.success.title') }}</ShadcnCardTitle>
        <ShadcnCardDescription>
          {{ t('auth.confirm.success.subtitle') }}
        </ShadcnCardDescription>
      </template>

      <template v-else>
        <div class="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
          <XCircle class="w-8 h-8 text-destructive" />
        </div>
        <ShadcnCardTitle class="text-2xl">{{ t('auth.confirm.error.title') }}</ShadcnCardTitle>
        <ShadcnCardDescription>
          {{ errorMessage }}
        </ShadcnCardDescription>
      </template>
    </ShadcnCardHeader>
    <ShadcnCardContent>
      <template v-if="status === 'success'">
        <p class="text-sm text-muted-foreground">
          {{ t('auth.confirm.success.redirecting') }}
        </p>
      </template>
      <template v-else-if="status === 'error'">
        <div class="space-y-4">
          <p class="text-sm text-muted-foreground">
            {{ t('auth.confirm.error.description') }}
          </p>
          <div class="flex gap-2 justify-center">
            <ShadcnButton as-child variant="outline">
              <NuxtLinkLocale to="/auth/register">
                {{ t('auth.confirm.error.tryAgain') }}
              </NuxtLinkLocale>
            </ShadcnButton>
            <ShadcnButton as-child>
              <NuxtLinkLocale to="/auth/login">
                {{ t('auth.confirm.error.login') }}
              </NuxtLinkLocale>
            </ShadcnButton>
          </div>
        </div>
      </template>
    </ShadcnCardContent>
  </ShadcnCard>
</template>
