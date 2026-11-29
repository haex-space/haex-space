```typescript
// Pick and parse a JSON file
const paths = await client.filesystem.selectFile({
  filters: [['JSON Files', ['json']]]
})

if (paths) {
  const bytes = await client.filesystem.readFile(paths[0])
  const data = JSON.parse(new TextDecoder().decode(bytes))
  console.log('Loaded data:', data)
}
```
