```json
{
  "permissions": {
    "http": [
      { "target": "https://api.example.com/*", "action": "GET" },
      { "target": "https://api.example.com/*", "action": "connect" },
      { "target": "*.github.com" }
    ]
  }
}
```

```typescript
// Check the permission for a URL before fetching
const canFetch = await client.permissions.checkWebAsync(
  'https://api.example.com/users',
)

if (canFetch) {
  const data = await client.web.fetchJsonAsync('https://api.example.com/users')
} else {
  // Not granted yet: fetchAsync would ask the user, a denial rejects the call
  console.log('No permission to fetch from this URL')
}
```
