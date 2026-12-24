/**
 * The server build rewrites `import.meta` to `globalThis._importMeta_`, even in the text of a code example.
 * This puts it back. The result is assembled from the match, because the build would rewrite a literal here too.
 */
export function restoreImportMeta(code: string): string {
  return code.replace(/globalThis(\.)_import(Meta)_/g, (_match, dot: string, meta: string) => `import${dot}${meta.toLowerCase()}`);
}
