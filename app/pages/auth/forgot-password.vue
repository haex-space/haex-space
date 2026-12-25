<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Loader2, ArrowLeft, Mail } from "@lucide/vue";
import { useMarketplaceStore } from "~/stores/marketplace";

definePageMeta({
  layout: "auth",
});

const { t } = useI18n();
const localePath = useLocalePath();
const marketplaceStore = useMarketplaceStore();

useSeoMeta({
  title: () => `${t('auth.forgotPassword.title')} - haex.space`,
  description: () => t('auth.forgotPassword.subtitle'),
});

const email = ref("");
const loading = ref(false);
const success = ref(false);

const turnstileToken = ref("");
const turnstileRef = ref();

onMounted(async () => {
  await marketplaceStore.init();
});

async function handleSubmit() {
  loading.value = true;

  try {
    const supabase = marketplaceStore.client;
    if (!supabase) {
      throw new Error();
    }

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.value,
      {
        redirectTo: `${window.location.origin}${localePath('/auth/reset-password')}`,
        captchaToken: turnstileToken.value,
      },
    );

    if (resetError) {
      throw resetError;
    }

    success.value = true;
  } catch (e: unknown) {
    toast.error(t("auth.forgotPassword.errors.failed"), { description: errorMessage(e) });
    // The token was used up by this attempt
    turnstileToken.value = "";
    turnstileRef.value?.reset();
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <ShadcnCard class="w-full max-w-md">
    <ShadcnCardHeader class="text-center">
      <ShadcnCardTitle class="text-2xl">{{ t("auth.forgotPassword.title") }}</ShadcnCardTitle>
      <ShadcnCardDescription>
        {{ t("auth.forgotPassword.subtitle") }}
      </ShadcnCardDescription>
    </ShadcnCardHeader>

    <ShadcnCardContent>
      <!-- Success State -->
      <div v-if="success" class="text-center space-y-4">
        <div class="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
          <Mail class="w-6 h-6 text-primary" />
        </div>
        <p class="text-sm text-muted-foreground">
          {{ t("auth.forgotPassword.successMessage") }}
        </p>
        <ShadcnButton as-child variant="outline" class="w-full">
          <NuxtLinkLocale to="/auth/login">
            <ArrowLeft class="w-4 h-4 mr-2" />
            {{ t("auth.forgotPassword.backToLogin") }}
          </NuxtLinkLocale>
        </ShadcnButton>
      </div>

      <!-- Form State -->
      <form v-else class="space-y-4" @submit.prevent="handleSubmit">
        <div class="space-y-2">
          <ShadcnLabel for="email">{{ t("auth.forgotPassword.email") }}</ShadcnLabel>
          <ShadcnInput
            id="email"
            v-model="email"
            type="email"
            :placeholder="t('auth.forgotPassword.emailPlaceholder')"
            required
            :disabled="loading"
          />
        </div>

        <ShadcnButton type="submit" class="w-full" :disabled="loading || !turnstileToken">
          <Loader2 v-if="loading" class="w-4 h-4 mr-2 animate-spin" />
          {{ t("auth.forgotPassword.submit") }}
        </ShadcnButton>

        <div class="text-center text-sm text-muted-foreground">
          <NuxtLinkLocale to="/auth/login" class="text-primary hover:underline">
            <ArrowLeft class="w-3 h-3 inline mr-1" />
            {{ t("auth.forgotPassword.backToLogin") }}
          </NuxtLinkLocale>
        </div>

        <ClientOnly>
          <div class="flex justify-center">
            <NuxtTurnstile ref="turnstileRef" v-model="turnstileToken" />
          </div>
        </ClientOnly>
      </form>
    </ShadcnCardContent>
  </ShadcnCard>
</template>
