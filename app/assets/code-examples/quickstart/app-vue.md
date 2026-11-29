```vue
<!-- src/App.vue -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { haex } from './haex'

const { client, context, isSetupComplete } = haex

const theme = computed(() => context.value?.theme)       // 'light' | 'dark' | 'system'
const locale = computed(() => context.value?.locale)     // 'en', 'de', etc.
const platform = computed(() => context.value?.platform) // 'linux', 'windows', 'macos', etc.

const note = ref('')

onMounted(async () => {
  // Runs the setup hook from haex.ts
  await client.setupComplete()
  note.value = (await client.storage.getItem('my-note')) ?? ''
})

async function saveNote() {
  await client.storage.setItem('my-note', note.value)
}
</script>

<template>
  <p v-if="!isSetupComplete">Initializing...</p>
  <div v-else class="container">
    <h1>My First Extension</h1>
    <p>Theme: {{ theme }} | Locale: {{ locale }} | Platform: {{ platform }}</p>
    <input v-model="note" />
    <button @click="saveNote">Save Note</button>
  </div>
</template>
```
