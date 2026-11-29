<script setup lang="ts">
import { Loader2, AlertCircle, Key, Trash2, Copy, Plus, Check } from 'lucide-vue-next'
import { useClipboard } from '@vueuse/core'
import { useMarketplaceStore, type ApiKey } from '~/stores/marketplace'

const { t } = useI18n()
const store = useMarketplaceStore()

const apiKeys = ref<ApiKey[]>([])
const loading = ref(false)
const loadError = ref('')
// Failures of creating or deleting a key belong to the open dialog; the list stays usable
const actionError = ref('')

const showCreateDialog = ref(false)
const newKeyName = ref('')
const newKeyExpiry = ref(90)
const creating = ref(false)
const createdKey = ref<string | null>(null)

// Kept after the dialog closes, so its text does not change while it fades out
const keyToDelete = ref<ApiKey | null>(null)
const showDeleteDialog = ref(false)
const deleting = ref(false)

const { copy, copied } = useClipboard({ copiedDuring: 2000 })

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

async function loadApiKeys() {
  loading.value = true
  loadError.value = ''
  try {
    apiKeys.value = await store.fetchApiKeys()
  } catch (error) {
    loadError.value = errorMessage(error)
  } finally {
    loading.value = false
  }
}

onMounted(loadApiKeys)

// The secret is shown once: however the dialog is closed, it must be gone
watch(showCreateDialog, (open) => {
  actionError.value = ''
  if (!open) createdKey.value = null
})

watch(showDeleteDialog, () => {
  actionError.value = ''
})

async function handleCreateKey() {
  if (!newKeyName.value.trim()) return

  creating.value = true
  actionError.value = ''
  try {
    const result = await store.createApiKey(newKeyName.value.trim(), newKeyExpiry.value)
    createdKey.value = result.apiKey.key
    newKeyName.value = ''
    newKeyExpiry.value = 90
    await loadApiKeys()
  } catch (error) {
    actionError.value = errorMessage(error)
  } finally {
    creating.value = false
  }
}

async function handleDeleteKey() {
  if (!keyToDelete.value) return

  const keyId = keyToDelete.value.id
  deleting.value = true
  actionError.value = ''
  try {
    await store.deleteApiKey(keyId)
    apiKeys.value = apiKeys.value.filter(k => k.id !== keyId)
    showDeleteDialog.value = false
  } catch (error) {
    actionError.value = errorMessage(error)
  } finally {
    deleting.value = false
  }
}

function confirmDeleteKey(key: ApiKey) {
  keyToDelete.value = key
  showDeleteDialog.value = true
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString()
}
</script>

<template>
  <Card>
    <CardHeader>
      <div class="flex items-center justify-between">
        <div>
          <CardTitle class="flex items-center gap-2">
            <Key class="h-5 w-5" />
            {{ t('developer.settings.apiKeys.title') }}
          </CardTitle>
          <CardDescription>
            {{ t('developer.settings.apiKeys.description') }}
          </CardDescription>
        </div>
        <Button size="sm" @click="showCreateDialog = true">
          <Plus class="h-4 w-4 mr-2" />
          {{ t('developer.settings.apiKeys.create') }}
        </Button>
      </div>
    </CardHeader>
    <CardContent>
      <div v-if="loading" class="flex items-center justify-center py-8">
        <Loader2 class="h-6 w-6 animate-spin text-muted-foreground" />
      </div>

      <div v-else-if="loadError" class="flex items-center gap-2 text-sm text-destructive py-4">
        <AlertCircle class="h-4 w-4" />
        {{ loadError }}
      </div>

      <div v-else-if="apiKeys.length === 0" class="text-center py-8 text-muted-foreground">
        <Key class="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>{{ t('developer.settings.apiKeys.empty') }}</p>
        <p class="text-sm mt-1">{{ t('developer.settings.apiKeys.emptyHint') }}</p>
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="key in apiKeys"
          :key="key.id"
          class="flex items-center justify-between p-3 rounded-lg border"
          :class="{ 'border-destructive/50 bg-destructive/5': key.expired }"
        >
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="font-medium">{{ key.name }}</span>
              <Badge v-if="key.expired" variant="destructive">
                {{ t('developer.settings.apiKeys.expired') }}
              </Badge>
            </div>
            <div class="text-sm text-muted-foreground space-x-4">
              <span>{{ key.keyPrefix }}...</span>
              <span>{{ t('developer.settings.apiKeys.expires') }}: {{ formatDate(key.expiresAt) }}</span>
              <span v-if="key.lastUsedAt">
                {{ t('developer.settings.apiKeys.lastUsed') }}: {{ formatDate(key.lastUsedAt) }}
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            :aria-label="`${t('developer.settings.apiKeys.deleteTitle')}: ${key.name}`"
            @click="confirmDeleteKey(key)"
          >
            <Trash2 class="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>

  <Dialog v-model:open="showDeleteDialog">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{{ t('developer.settings.apiKeys.deleteTitle') }}</DialogTitle>
        <DialogDescription>
          {{ t('developer.settings.apiKeys.deleteDescription', { name: keyToDelete?.name }) }}
        </DialogDescription>
      </DialogHeader>
      <div v-if="actionError" class="flex items-center gap-2 text-sm text-destructive">
        <AlertCircle class="h-4 w-4 shrink-0" />
        {{ actionError }}
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" :disabled="deleting" @click="showDeleteDialog = false">
          {{ t('developer.settings.apiKeys.cancel') }}
        </Button>
        <Button type="button" variant="destructive" :disabled="deleting" @click="handleDeleteKey">
          <Loader2 v-if="deleting" class="h-4 w-4 mr-2 animate-spin" />
          {{ t('developer.settings.apiKeys.deleteConfirm') }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <Dialog v-model:open="showCreateDialog">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{{ t('developer.settings.apiKeys.createTitle') }}</DialogTitle>
        <DialogDescription>
          {{ t('developer.settings.apiKeys.createDescription') }}
        </DialogDescription>
      </DialogHeader>

      <div v-if="createdKey" class="space-y-4">
        <div class="p-4 rounded-lg bg-muted">
          <p class="text-sm font-medium mb-2">{{ t('developer.settings.apiKeys.yourKey') }}</p>
          <div class="flex items-center gap-2">
            <code class="flex-1 text-sm bg-background p-2 rounded border break-all">{{ createdKey }}</code>
            <Button
              size="icon"
              variant="outline"
              :aria-label="t('developer.settings.apiKeys.copy')"
              @click="copy(createdKey)"
            >
              <Check v-if="copied" class="h-4 w-4 text-green-500" />
              <Copy v-else class="h-4 w-4" />
            </Button>
          </div>
          <p class="text-sm text-destructive mt-2">
            {{ t('developer.settings.apiKeys.keyWarning') }}
          </p>
        </div>
        <DialogFooter>
          <Button @click="showCreateDialog = false">
            {{ t('developer.settings.apiKeys.done') }}
          </Button>
        </DialogFooter>
      </div>

      <form v-else class="space-y-4" @submit.prevent="handleCreateKey">
        <div class="space-y-2">
          <Label for="keyName">{{ t('developer.settings.apiKeys.name') }}</Label>
          <Input
            id="keyName"
            v-model="newKeyName"
            :placeholder="t('developer.settings.apiKeys.namePlaceholder')"
            required
          />
        </div>
        <div class="space-y-2">
          <Label for="keyExpiry">{{ t('developer.settings.apiKeys.expiry') }}</Label>
          <Select v-model="newKeyExpiry">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem :value="30">30 {{ t('developer.settings.apiKeys.days') }}</SelectItem>
              <SelectItem :value="90">90 {{ t('developer.settings.apiKeys.days') }}</SelectItem>
              <SelectItem :value="180">180 {{ t('developer.settings.apiKeys.days') }}</SelectItem>
              <SelectItem :value="365">365 {{ t('developer.settings.apiKeys.days') }}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div v-if="actionError" class="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle class="h-4 w-4 shrink-0" />
          {{ actionError }}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" @click="showCreateDialog = false">
            {{ t('developer.settings.apiKeys.cancel') }}
          </Button>
          <Button type="submit" :disabled="creating || !newKeyName.trim()">
            <Loader2 v-if="creating" class="h-4 w-4 mr-2 animate-spin" />
            {{ t('developer.settings.apiKeys.createButton') }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
