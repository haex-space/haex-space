<script setup lang="ts">
const props = defineProps<{
  diagram: string
}>()

const colorMode = useColorMode()
const containerRef = ref<HTMLElement>()
const id = useId()
let seq = 0

async function render() {
  const container = containerRef.value
  if (!container) return

  const run = ++seq
  try {
    const mermaid = (await import('mermaid')).default
    const theme = colorMode.value === 'dark' ? 'dark' : 'default'
    mermaid.initialize({ startOnLoad: false, theme, securityLevel: 'loose' })
    const { svg } = await mermaid.render(`m${id}-${run}`, props.diagram)
    // A render started later (theme switched meanwhile) owns the container
    if (run === seq) container.innerHTML = svg
  } catch (error) {
    console.error('Failed to render diagram:', error)
  }
}

// Not onMounted: the container sits inside <ClientOnly>, which renders its
// slot only after its own mount, so it does not exist yet when this component
// mounts. Watching the ref renders as soon as it does.
watch([containerRef, () => colorMode.value, () => props.diagram], render, { flush: 'post' })
</script>

<template>
  <ClientOnly>
    <div ref="containerRef" class="overflow-x-auto" />
  </ClientOnly>
</template>
