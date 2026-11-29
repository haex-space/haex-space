```typescript
interface WebRequestOptions {
  method?: string               // 'GET' (default), 'POST', 'PUT', 'DELETE', 'PATCH', ...
  headers?: Record<string, string>
  body?: string | ArrayBuffer | Blob
  timeout?: number              // milliseconds
}

interface WebResponse {
  status: number
  statusText: string
  headers: Record<string, string>
  body: ArrayBuffer
  url: string
}
```
