const BUNDLE_FORMAT = 'haextension-bundle/2'

/**
 * The manifest of an uploaded bundle. Only the fields the portal reads are
 * typed; the complete object is passed on to the marketplace as it is.
 */
export interface BundleManifest {
  name: string
  version: string
  publicKey: string
  description?: string
  author?: string
  icon?: string
  permissions?: { http?: Array<{ target: string }> }
  [key: string]: unknown
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function parseManifest(json: string): BundleManifest | null {
  const parsed: unknown = JSON.parse(json)
  if (!isRecord(parsed)) return null

  const hasRequiredFields = [parsed.name, parsed.version, parsed.publicKey]
    .every(field => typeof field === 'string' && field !== '')
  return hasRequiredFields ? parsed as BundleManifest : null
}

/**
 * Whether a signature file is in the current format and for this publisher key.
 *
 * This is a plausibility check for early feedback, not a verification: the
 * signature itself can only be checked with the bundle tooling of
 * `@haex-space/vault-sdk` (Node.js), and haex-vault verifies every bundle
 * before it installs it.
 */
export function isSignatureFor(json: string, publicKey: string): boolean {
  const signature: unknown = JSON.parse(json)
  return isRecord(signature)
    && signature.format === BUNDLE_FORMAT
    && signature.publicKey === publicKey
}
