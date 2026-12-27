```typescript
// showImageAsync(options: { dataUrl: string }): Promise<{ success: boolean }>
// Shows an image, given as a data URL

const bytes = await client.filesystem.readFile(imagePath)

const dataUrl = await new Promise<string>((resolve) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result as string)
  reader.readAsDataURL(new Blob([new Uint8Array(bytes)], { type: 'image/png' }))
})

await client.filesystem.showImageAsync({ dataUrl })
```

```typescript
// openFileAsync(data: Uint8Array, options: { fileName: string; mimeType?: string }): Promise<{ success: boolean }>
// Opens the data in the system's default viewer

const pdf = await client.filesystem.readFile(pdfPath)

await client.filesystem.openFileAsync(pdf, {
  fileName: 'report.pdf',
  mimeType: 'application/pdf'
})
```
