// Publisher-side shapes of the marketplace API that @haex-space/marketplace-sdk does not cover
export interface Publisher {
  id: string
  userId: string
  displayName: string
  slug: string
  description?: string
  website?: string
  email?: string
  verified: boolean
  avatarUrl?: string
  createdAt: string
  updatedAt: string
}

export interface ExtensionVersion {
  id: string
  extensionId: string
  version: string
  changelog?: string
  bundlePath: string
  bundleSize: number
  bundleHash: string
  manifest?: Record<string, unknown>
  minAppVersion?: string
  maxAppVersion?: string
  permissions?: string[]
  publishedAt?: string
  createdAt: string
}

// Extension type for publisher dashboard (includes versions)
export interface PublisherExtension {
  id: string
  publisherId: string
  name: string
  slug: string
  author?: string
  shortDescription: string
  description?: string
  iconUrl?: string
  publicKey: string
  latestVersion?: string
  versions?: ExtensionVersion[]
  verified: boolean
  totalDownloads: number
  averageRating: number
  reviewCount: number
  tags: string[]
  createdAt: string
  updatedAt: string
}
