```typescript
interface SaveFileOptions {
  defaultPath?: string
  title?: string
  filters?: Array<{ name: string; extensions: string[] }>
}

interface SaveFileResult {
  path: string
  success: boolean
}

interface SaveFilesItem {
  fileName: string
  data: Uint8Array
}

interface SaveFilesResult {
  folder: string
  saved: Array<{ fileName: string; path: string }>
  failed: Array<{ fileName: string; error: string }>
}

interface SelectFileOptions {
  title?: string
  defaultPath?: string
  filters?: Array<[string, string[]]>  // [display name, extensions without dots]
  multiple?: boolean
}

interface SelectFolderOptions {
  title?: string
  defaultPath?: string
}

interface OpenFileOptions {
  fileName: string
  mimeType?: string
}

interface ShowImageOptions {
  dataUrl: string
}

interface FileStat {
  size: number
  isFile: boolean
  isDirectory: boolean
  isSymlink: boolean
  modified?: number  // Unix timestamp in milliseconds
  created?: number
  readonly: boolean
}

interface DirEntry {
  name: string
  path: string
  isFile: boolean
  isDirectory: boolean
  size: number
  modified?: number
}

// Keys of the object returned by knownPaths()
enum KnownPath {
  Home = 'home',
  Pictures = 'pictures',
  Downloads = 'downloads',
  Documents = 'documents',
  Desktop = 'desktop',
  Videos = 'videos'
}
```
