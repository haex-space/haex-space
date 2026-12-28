/**
 * `install-methods.json`: the commands of the install page, attached to every
 * haex-vault release and run by its install tests (haex-vault spec 124).
 * The page shows them as they are.
 */
export interface InstallMethod {
  /** Also the translation key: installMethods.<platform>.<id> */
  id: string
  platform: string
  kind: string
  /** Only package repositories and Homebrew; downloads have no commands */
  commands?: { install: string; update: string }
}

export interface InstallMethods {
  version: 1
  methods: InstallMethod[]
}

function isMethod(value: unknown): value is InstallMethod {
  const method = value as Partial<InstallMethod> | null
  if (typeof method?.id !== 'string' || typeof method.platform !== 'string' || typeof method.kind !== 'string') {
    return false
  }
  if (method.commands === undefined) return true
  return typeof method.commands?.install === 'string' && typeof method.commands.update === 'string'
}

/** null for anything but a well-formed file of the known format version */
export function parseInstallMethods(text: string): InstallMethods | null {
  try {
    const file = JSON.parse(text) as Partial<InstallMethods> | null
    if (file?.version !== 1 || !Array.isArray(file.methods) || !file.methods.every(isMethod)) return null
    return file as InstallMethods
  } catch {
    return null
  }
}
