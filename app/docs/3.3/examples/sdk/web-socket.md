```typescript
// client.web.socket.open(url: string, options?: { protocols?: string[]; headers?: Record<string, string> }): Promise<HaexSocket>

const socket = await client.web.socket.open('wss://api.example.com/live')

// Every listener returns a function that removes it
socket.onMessage((data) => {
  // text arrives as a string, binary data as a Uint8Array
  console.log('Received:', data)
})
socket.onError((reason) => console.error('Failed:', reason))
socket.onClose((code, reason) => console.log('Closed:', code, reason))

await socket.send(JSON.stringify({ type: 'subscribe' }))
await socket.close()
```
