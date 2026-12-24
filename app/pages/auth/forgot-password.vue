<script setup lang="ts">
import { Loader2, ArrowLeft, Mail } from "@lucide/vue";
import { useMarketplaceStore } from "~/stores/marketplace";

definePageMeta({
  layout: "auth",
});

const { t } = useI18n();
const marketplaceStore = useMarketplaceStore();

useSeoMeta({
  title: t("auth.forgotPassword.title") + " - haex.space",
  description: t("auth.forgotPassword.subtitle"),
});

const email = ref("");
const loading = ref(false);
const error = ref("");
const success = ref(false);

onMounted(async () => {
  await marketplaceStore.init();
});

async function handleSubmit() {
  loading.value = true;
  error.value = "";

  try {
    const supabase = marketplaceStore.client;
    if (!supabase) {
      throw new Error(t("auth.forgotPassword.errors.failed"));
    }

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.value,
      {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      },
    );

    if (resetError) {
      throw resetError;
    }

    success.value = true;
  } catch (e: unknown) {
    error.value = (e instanceof Error && e.message) || t("auth.forgotPassword.errors.failed");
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
        <NuxtLinkLocale to="/auth/login">
          <ShadcnButton variant="outline" class="w-full">
            <ArrowLeft class="w-4 h-4 mr-2" />
            {{ t("auth.forgotPassword.backToLogin") }}
          </ShadcnButton>
        </NuxtLinkLocale>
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

        <p v-if="error" class="text-sm text-destructive">
          {{ error }}
        </p>

        <ShadcnButton type="submit" class="w-full" :disabled="loading">
          <Loader2 v-if="loading" class="w-4 h-4 mr-2 animate-spin" />
          {{ t("auth.forgotPassword.submit") }}
        </ShadcnButton>

        <div class="text-center text-sm text-muted-foreground">
          <NuxtLinkLocale to="/auth/login" class="text-primary hover:underline">
            <ArrowLeft class="w-3 h-3 inline mr-1" />
            {{ t("auth.forgotPassword.backToLogin") }}
          </NuxtLinkLocale>
        </div>
      </form>
    </ShadcnCardContent>
  </ShadcnCard>
</template>
