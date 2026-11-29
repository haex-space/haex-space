```typescript
// Pick multiple files
const paths = await client.filesystem.selectFile({
  filters: [['Images', ['png', 'jpg', 'gif']]],
  multiple: true
})

for (const path of paths ?? []) {
  const bytes = await client.filesystem.readFile(path)
  console.log('Processing:', path, bytes.length)
}
```
