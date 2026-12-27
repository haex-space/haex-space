<script setup lang="ts">
const props = defineProps<{
  code?: string
  language?: string
  path?: string  // Example of the version, below its folder `examples` (e.g., '/sdk/vue-setup')
}>()

const { t } = useI18n()
const { content } = useDocs()

// Get markdown content from path
const markdownContent = computed(() => {
  if (props.path) {
    return content.value.examples[props.path] || ''
  }
  if (props.code) {
    // For inline code, wrap it in markdown code block
    return `\`\`\`${props.language || 'text'}\n${props.code}\n\`\`\``
  }
  return ''
})

// Extract raw code for clipboard (without markdown backticks)
// Supports multiple code blocks - combines all of them
const rawCode = computed(() => {
  const markdown = markdownContent.value
  if (!markdown) return props.code || ''

  // Match all code blocks and extract their content
  const codeBlockRegex = /```\w*\n([\s\S]*?)\n```/g
  const matches = [...markdown.matchAll(codeBlockRegex)]

  if (matches.length === 0) {
    return markdown.trim()
  }

  // Combine all code blocks with newlines
  return matches.map(match => match[1]!.trim()).join('\n\n')
})
</script>

<template>
  <div class="relative rounded-lg border bg-muted/30 overflow-hidden">
    <div class="overflow-x-auto text-sm [&_pre]:p-4 [&_pre]:m-0 [&_pre]:bg-transparent">
      <MDC :value="markdownContent" />
    </div>
    <UiButtonCopy
      :value="rawCode"
      :labels="{ copy: t('common.copy'), copied: t('common.copied') }"
      class="absolute top-2 right-2 bg-background/80"
    />
  </div>
</template>
