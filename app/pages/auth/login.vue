<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Loader2 } from "@lucide/vue";
import { useMarketplaceStore } from "~/stores/marketplace";

definePageMeta({
  layout: "auth",
});

const { t } = useI18n();
const localePath = useLocalePath();
const marketplaceStore = useMarketplaceStore();
const passwordLabels = usePasswordLabels();

useSeoMeta({
  title: () => `${t('common.login')} - haex.space`,
  description: () => t('auth.login.subtitle'),
});

const form = reactive({
  email: "",
  password: "",
  loading: false,
  error: "",
});

const turnstileToken = ref<string>("");
const turnstileRef = ref();

async function handleLogin() {
  if (!turnstileToken.value) {
    form.error = t("auth.login.errors.captchaRequired");
    return;
  }

  form.loading = true;
  form.error = "";

  try {
    await marketplaceStore.signIn(form.email, form.password, turnstileToken.value);
    await navigateTo(localePath("/developer"));
  } catch (e: unknown) {
    toast.error(t("auth.login.errors.failed"), { description: errorMessage(e) });
    // The token was used up by this attempt
    turnstileToken.value = ""
    turnstileRef.value?.reset();
  } finally {
    form.loading = false;
  }
}
</script>

<template>
  <ShadcnCard class="w-full max-w-md">
    <ShadcnCardHeader class="text-center">
      <ShadcnCardTitle class="text-2xl">{{ t("auth.login.title") }}</ShadcnCardTitle>
      <ShadcnCardDescription>
        {{ t("auth.login.subtitle") }}
      </ShadcnCardDescription>
    </ShadcnCardHeader>

    <ShadcnCardContent>
      <p class="text-sm text-muted-foreground mb-4">
        {{ t("auth.login.marketplaceDescription") }}
      </p>
      <form class="space-y-4" @submit.prevent="handleLogin">
        <div class="space-y-2">
          <ShadcnLabel for="email">{{ t("auth.login.email") }}</ShadcnLabel>
          <ShadcnInput
            id="email"
            v-model="form.email"
            type="email"
            :placeholder="t('auth.login.emailPlaceholder')"
            required
            :disabled="form.loading"
          />
        </div>
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <ShadcnLabel for="password">{{ t("auth.login.password") }}</ShadcnLabel>
            <NuxtLinkLocale
              to="/auth/forgot-password"
              class="text-xs text-muted-foreground hover:text-primary hover:underline"
            >
              {{ t("auth.login.forgotPassword") }}
            </NuxtLinkLocale>
          </div>
          <UiInputPassword
            id="password"
            v-model="form.password"
            :labels="passwordLabels"
            :placeholder="t('auth.login.passwordPlaceholder')"
            required
            :disabled="form.loading"
          />
        </div>

        <p v-if="form.error" class="text-sm text-destructive">
          {{ form.error }}
        </p>

        <ShadcnButton
          type="submit"
          class="w-full"
          :disabled="form.loading || !turnstileToken"
        >
          <Loader2 v-if="form.loading" class="w-4 h-4 mr-2 animate-spin" />
          {{ t("auth.login.submit") }}
        </ShadcnButton>
      </form>

      <div class="mt-6 text-center text-sm text-muted-foreground">
        {{ t("auth.login.noAccount") }}
        <NuxtLinkLocale to="/auth/register" class="text-primary hover:underline">
          {{ t("auth.login.signUp") }}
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
