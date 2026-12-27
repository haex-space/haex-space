```typescript
// saveFilesAsync(files: SaveFilesItem[], options?: { title?: string }): Promise<SaveFilesResult | null>
// Shows the folder dialog once and saves every file into the chosen folder

const encoder = new TextEncoder()

const result = await client.filesystem.saveFilesAsync([
  { fileName: 'notes.txt', data: encoder.encode('Buy milk') },
  { fileName: 'todo.md', data: encoder.encode('- call Jane') }
])

if (result) {
  console.log('Saved to', result.folder, result.saved.length)
  for (const { fileName, error } of result.failed) {
    console.error(fileName, error)
  }
}
```
