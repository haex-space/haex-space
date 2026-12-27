```typescript
// Save a file (opens a save dialog; resolves to null when the user cancels)
const data = new TextEncoder().encode(JSON.stringify(exportData))
const result = await client.filesystem.saveFileAsync(data, {
  defaultPath: 'notes-backup.json',
  title: 'Export notes',
  filters: [
    { name: 'JSON Files', extensions: ['json'] },
    { name: 'All Files', extensions: ['*'] }
  ]
})

if (result?.success) {
  console.log('Saved to:', result.path)
}

// Open a file with the system viewer
await client.filesystem.openFileAsync(pdfData, {
  fileName: 'report.pdf',
  mimeType: 'application/pdf'
})

// Show an image
await client.filesystem.showImageAsync({
  dataUrl: 'data:image/png;base64,...'
})

// Read and write by path: needs a `filesystem` permission for the folder
const bytes = await client.filesystem.readFile('/srv/exports/notes.json')
await client.filesystem.writeFile('/srv/exports/copy.json', bytes)
```
