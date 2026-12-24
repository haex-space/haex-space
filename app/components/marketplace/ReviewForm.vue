<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Star, Loader2 } from '@lucide/vue'
import type { ExtensionReview } from '~/stores/marketplace'

const props = defineProps<{
  extensionSlug: string
  existingReview?: ExtensionReview | null
}>()

const emit = defineEmits<{
  submitted: [review: ExtensionReview]
  deleted: []
}>()

const { t } = useI18n()
const store = useMarketplaceStore()

const rating = ref(props.existingReview?.rating ?? 0)
const title = ref(props.existingReview?.title ?? '')
const content = ref(props.existingReview?.content ?? '')
const hoverRating = ref(0)
const submitting = ref(false)
const deleting = ref(false)
const deleteDialogOpen = ref(false)
const error = ref('')

const isEditing = computed(() => !!props.existingReview)

// Update form when existingReview changes
watch(() => props.existingReview, (review) => {
  if (review) {
    rating.value = review.rating
    title.value = review.title ?? ''
    content.value = review.content ?? ''
  }
}, { immediate: true })

async function handleSubmit() {
  // Frontend validation (backend also validates with zod: min 1, max 5)
  if (rating.value < 1 || rating.value > 5) {
    error.value = t('marketplace.reviews.errors.ratingRequired')
    return
  }

  submitting.value = true
  error.value = ''

  const wasEditing = isEditing.value

  try {
    const data = {
      rating: Math.min(5, Math.max(1, Math.round(rating.value))), // Ensure integer 1-5
      title: title.value.slice(0, 100),
      content: content.value.slice(0, 2000),
    }

    let review: ExtensionReview
    if (isEditing.value) {
      review = await store.updateReview(props.extensionSlug, data)
    } else {
      review = await store.createReview(props.extensionSlug, data)
    }

    toast.success(t(wasEditing ? 'marketplace.reviews.updated' : 'marketplace.reviews.submitted'))
    emit('submitted', review)
  } catch (e: unknown) {
    toast.error(t('marketplace.reviews.errors.submitFailed'), { description: errorMessage(e) })
  } finally {
    submitting.value = false
  }
}

async function handleDelete() {
  deleting.value = true
  error.value = ''

  try {
    await store.deleteReview(props.extensionSlug)
    rating.value = 0
    title.value = ''
    content.value = ''
    deleteDialogOpen.value = false
    toast.success(t('marketplace.reviews.deleted'))
    emit('deleted')
  } catch (e: unknown) {
    toast.error(t('marketplace.reviews.errors.deleteFailed'), { description: errorMessage(e) })
  } finally {
    deleting.value = false
  }
}

function setRating(value: number) {
  // Ensure rating is between 1 and 5
  rating.value = Math.min(5, Math.max(1, value))
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="handleSubmit">
    <!-- Star Rating -->
    <div class="space-y-2">
      <ShadcnLabel>{{ t('marketplace.reviews.rating') }} *</ShadcnLabel>
      <div class="flex items-center gap-1">
        <button
          v-for="i in 5"
          :key="i"
          type="button"
          class="p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          :aria-label="`${i}/5`"
          :aria-pressed="rating === i"
          @click="setRating(i)"
          @mouseenter="hoverRating = i"
          @mouseleave="hoverRating = 0"
        >
          <Star
            class="h-6 w-6 transition-colors"
            :class="[
              (hoverRating || rating) >= i
                ? 'fill-tertiary text-tertiary'
                : 'text-muted-foreground'
            ]"
          />
        </button>
        <span v-if="rating > 0" class="ml-2 text-sm text-muted-foreground">
          {{ rating }}/5
        </span>
      </div>
    </div>

    <!-- Title (optional) -->
    <div class="space-y-2">
      <ShadcnLabel for="review-title">{{ t('marketplace.reviews.reviewTitle') }}</ShadcnLabel>
      <ShadcnInput
        id="review-title"
        v-model="title"
        :placeholder="t('marketplace.reviews.titlePlaceholder')"
        :disabled="submitting"
        maxlength="100"
      />
    </div>

    <!-- Content (optional) -->
    <div class="space-y-2">
      <ShadcnLabel for="review-content">{{ t('marketplace.reviews.content') }}</ShadcnLabel>
      <ShadcnTextarea
        id="review-content"
        v-model="content"
        :placeholder="t('marketplace.reviews.contentPlaceholder')"
        :disabled="submitting"
        rows="4"
        maxlength="2000"
      />
    </div>

    <!-- Error -->
    <p v-if="error" class="text-sm text-destructive">
      {{ error }}
    </p>

    <!-- Actions -->
    <div class="flex items-center gap-2">
      <ShadcnButton type="submit" :disabled="submitting || deleting || rating < 1">
        <Loader2 v-if="submitting" class="h-4 w-4 mr-2 animate-spin" />
        {{ isEditing ? t('marketplace.reviews.update') : t('marketplace.reviews.submit') }}
      </ShadcnButton>
      <ShadcnButton
        v-if="isEditing"
        type="button"
        variant="destructive"
        :disabled="submitting || deleting"
        @click="deleteDialogOpen = true"
      >
        {{ t('marketplace.reviews.delete') }}
      </ShadcnButton>
    </div>

    <ShadcnAlertDialog v-model:open="deleteDialogOpen">
      <ShadcnAlertDialogContent>
        <ShadcnAlertDialogHeader>
          <ShadcnAlertDialogTitle>{{ t('marketplace.reviews.delete') }}</ShadcnAlertDialogTitle>
          <ShadcnAlertDialogDescription>
            {{ t('marketplace.reviews.confirmDelete') }}
          </ShadcnAlertDialogDescription>
        </ShadcnAlertDialogHeader>
        <ShadcnAlertDialogFooter>
          <ShadcnAlertDialogCancel :disabled="deleting">{{ t('common.cancel') }}</ShadcnAlertDialogCancel>
          <ShadcnButton type="button" variant="destructive" :disabled="deleting" @click="handleDelete">
            <Loader2 v-if="deleting" class="h-4 w-4 mr-2 animate-spin" />
            {{ t('marketplace.reviews.delete') }}
          </ShadcnButton>
        </ShadcnAlertDialogFooter>
      </ShadcnAlertDialogContent>
    </ShadcnAlertDialog>
  </form>
</template>
