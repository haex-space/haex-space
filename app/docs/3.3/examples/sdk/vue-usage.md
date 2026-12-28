```vue
<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { haex } from './haex'

const { client, context, isSetupComplete, getTableName } = haex

const theme = computed(() => context.value?.theme)       // 'light' | 'dark' | 'system'
const locale = computed(() => context.value?.locale)     // 'en', 'de', etc.
const platform = computed(() => context.value?.platform) // 'linux', 'windows', 'macos', 'android', 'ios', etc.

watch(theme, (value) => {
  const dark = value === 'dark' || (value === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
}, { immediate: true })

// Runs the setup hook; isSetupComplete becomes true afterwards
onMounted(() => client.setupComplete())

async function loadData() {
  const users = await client.query(`SELECT * FROM ${getTableName('users')}`)
  console.log(users)
}
</script>

<template>
  <p v-if="!isSetupComplete">Initializing...</p>
  <button v-else @click="loadData">Load data</button>
</template>
```
