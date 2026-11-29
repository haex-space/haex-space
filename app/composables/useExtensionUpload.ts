import JSZip from 'jszip'

const MANIFEST_PATH = 'haextension/manifest.json'
const SIGNATURE_PATH = 'haextension/signature.json'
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

function parseManifest(json: string): BundleManifest | null {
  const parsed: unknown = JSON.parse(json)
  if (!isRecord(parsed)) return null

  const hasRequiredFields = [parsed.name, parsed.version, parsed.publicKey]
    .every(field => typeof field === 'string' && field !== '')
  return hasRequiredFields ? parsed as BundleManifest : null
}

/**
 * Whether the bundle carries a signature file in the current format for this
 * publisher key.
 *
 * This is a plausibility check for early feedback, not a verification: the
 * signature itself can only be checked with the bundle tooling of
 * `@haex-space/vault-sdk` (Node.js), and haex-vault verifies every bundle
 * before it installs it.
 */
async function hasSignatureFor(zip: JSZip, publicKey: string): Promise<boolean> {
  const signatureFile = zip.file(SIGNATURE_PATH)
  if (!signatureFile) return false

  const signature: unknown = JSON.parse(await signatureFile.async('string'))
  return isRecord(signature)
    && signature.format === BUNDLE_FORMAT
    && signature.publicKey === publicKey
}

/**
 * Compare two semver version strings
 * Returns: 1 if a > b, -1 if a < b, 0 if equal
 */
function compareSemver(a: string, b: string): number {
  const parseVersion = (v: string) => {
    const parts = v.replace(/^v/, '').split('.')
    return {
      major: parseInt(parts[0] || '0', 10),
      minor: parseInt(parts[1] || '0', 10),
      patch: parseInt(parts[2] || '0', 10),
    }
  }

  const vA = parseVersion(a)
  const vB = parseVersion(b)

  if (vA.major !== vB.major) return vA.major > vB.major ? 1 : -1
  if (vA.minor !== vB.minor) return vA.minor > vB.minor ? 1 : -1
  if (vA.patch !== vB.patch) return vA.patch > vB.patch ? 1 : -1
  return 0
}

const ICON_MIME_TYPES: Record<string, string> = {
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  ico: 'image/x-icon',
  webp: 'image/webp',
}

export interface ExtensionUploadOptions {
  /** Optional public key to validate against (for version uploads) */
  expectedPublicKey?: Ref<string | undefined> | string
  /** Current version to compare against (for version uploads) */
  currentVersion?: Ref<string | undefined> | string
}

export function useExtensionUpload(options: ExtensionUploadOptions = {}) {
  const { t } = useI18n()

  const file = ref<File | null>(null)
  const manifest = ref<BundleManifest | null>(null)
  const iconUrl = ref<string | null>(null)
  const parseError = ref('')
  const isProcessing = ref(false)

  const isValid = computed(() => !!manifest.value && !!file.value)

  /** Returns the i18n key of the reason a bundle is refused, or the parsed manifest */
  async function inspectBundle(zip: JSZip): Promise<BundleManifest | string> {
    const manifestFile = zip.file(MANIFEST_PATH)
    if (!manifestFile) return 'developer.extensions.new.upload.noManifest'

    const parsedManifest = parseManifest(await manifestFile.async('string'))
    if (!parsedManifest) return 'developer.extensions.new.upload.invalidManifest'

    const expectedKey = unref(options.expectedPublicKey)
    if (expectedKey && parsedManifest.publicKey !== expectedKey) {
      return 'developer.extensions.version.publicKeyMismatch'
    }

    if (!(await hasSignatureFor(zip, parsedManifest.publicKey))) {
      return 'developer.extensions.new.upload.invalidSignature'
    }

    return parsedManifest
  }

  async function processFile(uploadedFile: File) {
    clear()

    if (!uploadedFile.name.endsWith('.xt')) {
      parseError.value = t('developer.extensions.new.upload.invalidFormat')
      return
    }

    isProcessing.value = true
    try {
      const zip = await JSZip.loadAsync(uploadedFile)

      const inspected = await inspectBundle(zip)
      if (typeof inspected === 'string') {
        parseError.value = t(inspected)
        return
      }

      const currentVersion = unref(options.currentVersion)
      if (currentVersion && compareSemver(inspected.version, currentVersion) <= 0) {
        parseError.value = t('developer.extensions.version.versionTooLow', {
          current: currentVersion,
          new: inspected.version,
        })
        return
      }

      const iconFile = inspected.icon ? zip.file(inspected.icon) : null
      if (iconFile && inspected.icon) {
        const extension = inspected.icon.split('.').pop()?.toLowerCase() ?? ''
        const iconBlob = await iconFile.async('blob')
        iconUrl.value = URL.createObjectURL(
          new Blob([iconBlob], { type: ICON_MIME_TYPES[extension] ?? 'image/png' }),
        )
      }

      file.value = uploadedFile
      manifest.value = inspected
    } catch (err) {
      console.error('Failed to parse extension:', err)
      parseError.value = t('developer.extensions.new.upload.parseError')
    } finally {
      isProcessing.value = false
    }
  }

  function clear() {
    if (iconUrl.value) {
      URL.revokeObjectURL(iconUrl.value)
    }
    file.value = null
    manifest.value = null
    iconUrl.value = null
    parseError.value = ''
  }

  // The preview icon is an object URL and lives until it is revoked
  onBeforeUnmount(clear)

  async function getIconFile(): Promise<File | null> {
    if (!iconUrl.value || !manifest.value?.icon) return null

    try {
      const response = await fetch(iconUrl.value)
      const blob = await response.blob()
      const fileName = manifest.value.icon.split('/').pop() ?? 'icon'
      return new File([blob], fileName, { type: blob.type })
    } catch {
      return null
    }
  }

  return {
    file,
    manifest,
    iconUrl,
    parseError,
    isProcessing,
    isValid,

    processFile,
    clear,
    getIconFile,
  }
}
