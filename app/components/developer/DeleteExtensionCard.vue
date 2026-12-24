<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Loader2, Trash2 } from '@lucide/vue'
import { useMarketplaceStore } from '~/stores/marketplace'

const props = defineProps<{
  extension: { slug: string, name: string }
}>()

const { t } = useI18n()
const localePath = useLocalePath()
const store = useMarketplaceStore()

const dialogOpen = ref(false)
const confirmName = ref('')
const deleting = ref(false)

const canConfirm = computed(() => confirmName.value === props.extension.name)

watch(dialogOpen, (open) => {
  if (!open) {
    confirmName.value = ''
  }
})

async function handleDelete() {
  if (!canConfirm.value) return

  deleting.value = true

  try {
    await store.deleteExtension(props.extension.slug)
    toast.success(t('developer.extensions.edit.deleted'))
    await navigateTo(localePath('/developer/extensions'))
  } catch (err: unknown) {
    toast.error(t('developer.extensions.edit.deleteFailed'), { description: errorMessage(err) })
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <ShadcnCard class="border-destructive/50">
    <ShadcnCardHeader>
      <ShadcnCardTitle class="text-base text-destructive">{{ t('developer.extensions.edit.delete') }}</ShadcnCardTitle>
      <ShadcnCardDescription>{{ t('developer.extensions.edit.deleteWarning') }}</ShadcnCardDescription>
    </ShadcnCardHeader>
    <ShadcnCardContent>
      <ShadcnButton variant="destructive" class="w-full" @click="dialogOpen = true">
        <Trash2 class="h-4 w-4 mr-2" />
        {{ t('developer.extensions.edit.delete') }}
      </ShadcnButton>
    </ShadcnCardContent>
  </ShadcnCard>

  <ShadcnAlertDialog v-model:open="dialogOpen">
    <ShadcnAlertDialogContent>
      <ShadcnAlertDialogHeader>
        <ShadcnAlertDialogTitle>{{ t('developer.extensions.edit.delete') }}</ShadcnAlertDialogTitle>
        <ShadcnAlertDialogDescription>
          {{ t('developer.extensions.edit.deleteWarning') }}
        </ShadcnAlertDialogDescription>
      </ShadcnAlertDialogHeader>
      <div class="space-y-2 py-2">
        <ShadcnLabel for="delete-confirm">{{ t('developer.extensions.edit.deleteTypeName', { name: extension.name }) }}</ShadcnLabel>
        <ShadcnInput
          id="delete-confirm"
          v-model="confirmName"
          :placeholder="extension.name"
          autocomplete="off"
        />
      </div>
      <ShadcnAlertDialogFooter>
        <ShadcnAlertDialogCancel :disabled="deleting">{{ t('common.cancel') }}</ShadcnAlertDialogCancel>
        <ShadcnButton
          variant="destructive"
          :disabled="!canConfirm || deleting"
          @click="handleDelete"
        >
          <Loader2 v-if="deleting" class="h-4 w-4 mr-2 animate-spin" />
          {{ deleting ? t('developer.extensions.edit.deleting') : t('developer.extensions.edit.deleteConfirm') }}
        </ShadcnButton>
      </ShadcnAlertDialogFooter>
    </ShadcnAlertDialogContent>
  </ShadcnAlertDialog>
</template>
