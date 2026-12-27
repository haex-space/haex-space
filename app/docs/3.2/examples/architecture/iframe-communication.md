```typescript
// The SDK hides this protocol. As an extension developer you call the client
// API (client.query, client.execute, ...). This is what happens underneath.

// 1. Handshake: haex-vault hands the frame a private MessagePort and the SDK
//    confirms on it. From then on all traffic uses this port.

// 2. A request from the extension
port.postMessage({
  id: 'req_1',
  method: 'extension_database_query',
  params: { /* the statement and its values */ },
  timestamp: Date.now(),
})

// 3. The answer from haex-vault
//    { id: 'req_1', result: [ ... ] }
//    { id: 'req_1', error: { code: 1002, message: '...' } }
//
// Error 1002 means denied. Error 1004 means "permission needed": the SDK waits
// for your decision in the permission dialog and repeats the request.
```
