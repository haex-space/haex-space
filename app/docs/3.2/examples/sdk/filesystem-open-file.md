```typescript
// selectFile(options?: SelectFileOptions): Promise<string[] | null>
// Shows the file dialog and returns the chosen paths, or null if the user cancelled

const paths = await client.filesystem.selectFile({
  title: 'Open a note',
  filters: [
    ['Text Files', ['txt', 'md']],
    ['All Files', ['*']]
  ]
})

if (paths) {
  // A path chosen in a dialog can be read without another prompt
  const bytes = await client.filesystem.readFile(paths[0])
  console.log('Content:', new TextDecoder().decode(bytes))
}
```
