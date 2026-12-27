```typescript
interface WebRequestOptions {
  method?: string               // 'GET' (default), 'POST', 'PUT', 'DELETE', 'PATCH', ...
  headers?: Record<string, string>
  body?: string | ArrayBuffer | Blob
  timeout?: number              // milliseconds; at most the limit of your extension (5 seconds by default)
}

interface WebResponse {
  status: number
  statusText: string
  headers: Record<string, string>
  body: ArrayBuffer
  url: string
}

interface HaexSocket {
  readonly protocol: string     // the sub-protocol the server chose, '' if none
  send(data: string | Uint8Array): Promise<void>
  close(code?: number, reason?: string): Promise<void>
  onMessage(callback: (data: string | Uint8Array) => void): () => void
  onClose(callback: (code: number, reason: string) => void): () => void
  onError(callback: (reason: SocketErrorReason) => void): () => void
}

type SocketErrorReason =
  | 'denied' | 'refused_address' | 'handshake_failed'
  | 'timed_out' | 'limit' | 'ack_failed'
```
