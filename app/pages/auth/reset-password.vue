<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Loader2, CheckCircle, XCircle } from "@lucide/vue";
import { useMarketplaceStore } from "~/stores/marketplace";

definePageMeta({
  layout: "auth",
});

const { t } = useI18n();
const marketplaceStore = useMarketplaceStore();
const passwordLabels = usePasswordLabels();

useSeoMeta({
  title: () => `${t('auth.resetPassword.title')} - haex.space`,
  description: () => t('auth.resetPassword.subtitle'),
});

const password = ref("");
const confirmPassword = ref("");
const loading = ref(false);
const error = ref("");
const success = ref(false);
const initializing = ref(true);
const hasSessionError = ref(false);

onMounted(async () => {
  await marketplaceStore.init();
  const supabase = marketplaceStore.client;

  if (!supabase) {
    hasSessionError.value = true;
    error.value = t("auth.resetPassword.errors.noSession");
    initializing.value = false;
    return;
  }

  // Supabase sends recovery tokens in the URL hash
  // Format: #access_token=...&refresh_token=...&type=recovery
  const hash = window.location.hash;
  if (hash && hash.includes("type=recovery")) {
    const params = new URLSearchParams(hash.substring(1));
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");

    if (accessToken && refreshToken) {
      try {
        const { error: setSessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });

        if (setSessionError) {
          throw setSessionError;
        }
      } catch (e: unknown) {
        hasSessionError.value = true;
        error.value = (e instanceof Error && e.message) || t("auth.resetPassword.errors.invalidToken");
      }
    }
  }

  const { data: { session } } = await supabase.auth.getSession();
  if (!session && !hasSessionError.value) {
    hasSessionError.value = true;
    error.value = t("auth.resetPassword.errors.noSession");
  }

  initializing.value = false;
});

const passwordsMatch = computed(() => password.value === confirmPassword.value);
const passwordValid = computed(() => password.value.length >= 8);

async function handleSubmit() {
  if (!passwordsMatch.value) {
    error.value = t("auth.resetPassword.errors.passwordMismatch");
    return;
  }
  if (!passwordValid.value) {
    error.value = t("auth.resetPassword.errors.passwordTooShort");
    return;
  }

  loading.value = true;
  error.value = "";

  try {
    const supabase = marketplaceStore.client;
    if (!supabase) {
      throw new Error();
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: password.value,
    });

    if (updateError) {
      throw updateError;
    }

    success.value = true;
    await supabase.auth.signOut();
  } catch (e: unknown) {
    toast.error(t("auth.resetPassword.errors.failed"), { description: errorMessage(e) });
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <ShadcnCard class="w-full max-w-md">
    <ShadcnCardHeader class="text-center">
      <ShadcnCardTitle class="text-2xl">{{ t("auth.resetPassword.title") }}</ShadcnCardTitle>
      <ShadcnCardDescription>
        {{ t("auth.resetPassword.subtitle") }}
      </ShadcnCardDescription>
    </ShadcnCardHeader>

    <ShadcnCardContent>
      <div v-if="initializing" class="flex justify-center py-8">
        <Loader2 class="w-8 h-8 animate-spin text-primary" />
      </div>

      <div v-else-if="hasSessionError" class="text-center space-y-4">
        <div class="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
          <XCircle class="w-6 h-6 text-destructive" />
        </div>
        <p class="text-sm text-muted-foreground">
          {{ error || t("auth.resetPassword.errors.invalidToken") }}
        </p>
        <ShadcnButton as-child variant="outline" class="w-full">
          <NuxtLinkLocale to="/auth/forgot-password">
            {{ t("auth.resetPassword.requestNewLink") }}
          </NuxtLinkLocale>
        </ShadcnButton>
      </div>

      <div v-else-if="success" class="text-center space-y-4">
        <div class="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
          <CheckCircle class="w-6 h-6 text-primary" />
        </div>
        <p class="text-sm text-muted-foreground">
          {{ t("auth.resetPassword.successMessage") }}
        </p>
        <ShadcnButton as-child class="w-full">
          <NuxtLinkLocale to="/auth/login">
            {{ t("auth.resetPassword.goToLogin") }}
          </NuxtLinkLocale>
        </ShadcnButton>
      </div>

      <form v-else class="space-y-4" @submit.prevent="handleSubmit">
        <div class="space-y-2">
          <ShadcnLabel for="password">{{ t("auth.resetPassword.password") }}</ShadcnLabel>
          <UiInputPassword
            id="password"
            v-model="password"
            :labels="passwordLabels"
            :placeholder="t('auth.resetPassword.passwordPlaceholder')"
            required
            :disabled="loading"
          />
          <p v-if="password && !passwordValid" class="text-xs text-muted-foreground">
            {{ t("auth.resetPassword.passwordHint") }}
          </p>
        </div>

        <div class="space-y-2">
          <ShadcnLabel for="confirm-password">{{ t("auth.resetPassword.confirmPassword") }}</ShadcnLabel>
          <UiInputPassword
            id="confirm-password"
            v-model="confirmPassword"
            :labels="passwordLabels"
            :placeholder="t('auth.resetPassword.confirmPasswordPlaceholder')"
            required
            :disabled="loading"
          />
          <p v-if="confirmPassword && !passwordsMatch" class="text-xs text-destructive">
            {{ t("auth.resetPassword.errors.passwordMismatch") }}
          </p>
        </div>

        <p v-if="error" class="text-sm text-destructive">
          {{ error }}
        </p>

        <ShadcnButton
          type="submit"
          class="w-full"
          :disabled="loading || !passwordValid || !passwordsMatch"
        >
          <Loader2 v-if="loading" class="w-4 h-4 mr-2 animate-spin" />
          {{ t("auth.resetPassword.submit") }}
        </ShadcnButton>
      </form>
    </ShadcnCardContent>
  </ShadcnCard>
</template>
