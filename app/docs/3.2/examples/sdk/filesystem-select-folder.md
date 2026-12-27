```typescript
// selectFolder(options?: SelectFolderOptions): Promise<string | null>
// Shows the folder dialog and returns the chosen path, or null if the user cancelled

const folder = await client.filesystem.selectFolder({ title: 'Choose a project folder' })

if (folder) {
  const entries = await client.filesystem.readDir(folder)

  for (const entry of entries) {
    console.log(entry.isDirectory ? 'dir ' : 'file', entry.name, entry.size)
  }
}
```
