import { defineStore } from 'pinia'
import { createClient, type SupabaseClient, type User, type Session } from '@supabase/supabase-js'
import {
  createMarketplaceClient,
  MarketplaceApiError,
  type MarketplaceClient,
  type CategoryWithCount,
  type ExtensionListItem,
  type ExtensionDetail,
  type ExtensionReview,
  type ListExtensionsParams,
  type ListReviewsParams,
  type ApiKey,
  type CreatedApiKey,
  type ListApiKeysResponse,
  type CreateApiKeyResponse,
} from '@haex-space/marketplace-sdk'
import type { Publisher, PublisherExtension } from '~/types/marketplace'

// Re-export SDK types for convenience
export type { CategoryWithCount, ExtensionListItem, ExtensionDetail, ExtensionReview, ListExtensionsParams, ListReviewsParams, ApiKey, CreatedApiKey }

export const useMarketplaceStore = defineStore('marketplace', () => {
  const config = useRuntimeConfig()

  // Marketplace SDK client for public API (lazy initialized, client-side only)
  let _marketplaceClient: MarketplaceClient | null = null
  function getMarketplaceClient(): MarketplaceClient {
    if (!_marketplaceClient) {
      _marketplaceClient = createMarketplaceClient({
        baseUrl: config.public.marketplaceApiUrl as string,
        fetch: globalThis.fetch?.bind(globalThis),
      })
    }
    return _marketplaceClient
  }

  // State
  const client = ref<SupabaseClient | null>(null)
  const user = ref<User | null>(null)
  const session = ref<Session | null>(null)
  const loading = ref(true)
  const initialized = ref(false)
  const publisher = ref<Publisher | null>(null)
  // Set when it is unknown whether the user has a publisher profile
  const publisherLoadFailed = ref(false)
  const extensions = ref<PublisherExtension[]>([])
  const categories = ref<CategoryWithCount[]>([])
  // Unsaved marketplace descriptions by extension slug, shown by the preview
  const descriptionDrafts = ref<Record<string, string>>({})

  // Getters
  const isAuthenticated = computed(() => !!user.value)
  const hasPublisher = computed(() => !!publisher.value)
  const accessToken = computed(() => session.value?.access_token ?? null)

  // Initialize Supabase client
  function initClient() {
    if (client.value) return client.value

    const url = config.public.marketplaceSupabaseUrl as string
    const key = config.public.marketplaceSupabaseKey as string

    if (!url || !key) {
      console.warn('Marketplace Supabase credentials not configured')
      loading.value = false
      return null
    }

    client.value = createClient(url, key, {
      auth: {
        persistSession: true,
        storageKey: 'marketplace-auth',
      }
    })

    return client.value
  }

  // The layout and the route middleware both initialize on a first page load;
  // a second run would register a second auth listener.
  let initPromise: Promise<void> | null = null
  function init() {
    return (initPromise ??= loadSession())
  }

  async function loadSession() {
    const supabase = initClient()
    if (!supabase) return

    try {
      const { data } = await supabase.auth.getSession()
      session.value = data.session
      user.value = data.session?.user ?? null

      // Listen for auth changes
      supabase.auth.onAuthStateChange((_event, newSession) => {
        // Signing in with another account does not sign out first
        const switchedUser = newSession?.user.id !== user.value?.id
        if (switchedUser) clearAccountData()

        session.value = newSession
        user.value = newSession?.user ?? null

        // Supabase must not be called from within this callback
        if (switchedUser && newSession) setTimeout(fetchPublisher)
      })

      // Load publisher if authenticated
      if (user.value) {
        await fetchPublisher()
      }
    } finally {
      loading.value = false
      initialized.value = true
    }
  }

  function clearAccountData() {
    publisher.value = null
    publisherLoadFailed.value = false
    extensions.value = []
    descriptionDrafts.value = {}
  }

  // Auth actions
  async function signIn(email: string, password: string, captchaToken?: string) {
    const supabase = initClient()
    if (!supabase) throw new Error('Marketplace client not initialized')

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
      options: {
        captchaToken,
      },
    })

    if (error) throw error

    // Fetch publisher after login
    await fetchPublisher()

    return data
  }

  /** `confirmPath` is the page the link in the confirmation mail opens */
  async function signUp(email: string, password: string, confirmPath: string, captchaToken?: string) {
    const supabase = initClient()
    if (!supabase) throw new Error('Marketplace client not initialized')

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}${confirmPath}?type=marketplace`,
        captchaToken,
      }
    })

    if (error) throw error
    return data
  }

  async function signOut() {
    const supabase = initClient()
    if (!supabase) throw new Error('Marketplace client not initialized')

    const { error } = await supabase.auth.signOut()
    if (error) throw error

    user.value = null
    session.value = null
    clearAccountData()
  }

  // API helper
  async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const apiUrl = config.public.marketplaceApiUrl as string

    const headers = new Headers(options.headers)
    // A FormData body needs the multipart boundary the browser generates
    if (!(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json')
    }
    if (accessToken.value) {
      headers.set('Authorization', `Bearer ${accessToken.value}`)
    }

    const response = await fetch(`${apiUrl}${endpoint}`, {
      ...options,
      headers
    })

    if (!response.ok) {
      const error = await response.json().catch(() => null)
      throw new MarketplaceApiError(error?.error || 'Request failed', response.status)
    }

    // Deletes may answer without a body, which `json()` cannot parse
    if (response.status === 204) {
      return undefined as T
    }

    return response.json()
  }

  // Publisher actions
  async function fetchPublisher() {
    try {
      const data = await fetchApi<{ publisher: Publisher }>('/publishers/me')
      publisher.value = data.publisher
      publisherLoadFailed.value = false
    } catch (error) {
      publisher.value = null
      // 404: the user has no publisher profile yet
      publisherLoadFailed.value = !isNotFoundError(error)
    }
  }

  async function createPublisher(data: {
    displayName: string
    slug: string
    description?: string
    website?: string
    email?: string
  }) {
    const result = await fetchApi<{ publisher: Publisher }>('/publishers', {
      method: 'POST',
      body: JSON.stringify(data)
    })
    publisher.value = result.publisher
    return result.publisher
  }

  async function updatePublisher(data: Partial<{
    displayName: string
    slug: string
    description?: string
    website?: string
    email?: string
  }>) {
    const result = await fetchApi<{ publisher: Publisher }>('/publishers/me', {
      method: 'PATCH',
      body: JSON.stringify(data)
    })
    publisher.value = result.publisher
    return result.publisher
  }

  // Extension actions (publisher-specific, not using SDK)
  async function fetchMyExtensions() {
    const data = await fetchApi<{ extensions: PublisherExtension[] }>('/publish/extensions')
    extensions.value = data.extensions
    return data.extensions
  }

  async function createExtension(data: {
    name: string
    slug: string
    publicKey: string
    shortDescription: string
    description?: string
    categoryId?: string
    tags?: string[]
  }) {
    const result = await fetchApi<{ extension: PublisherExtension }>('/publish/extensions', {
      method: 'POST',
      body: JSON.stringify(data)
    })
    extensions.value.push(result.extension)
    return result.extension
  }

  async function updateExtension(slug: string, data: Partial<{
    name: string
    shortDescription: string
    description: string
    categoryId: string
    tags: string[]
  }>) {
    const result = await fetchApi<{ extension: PublisherExtension }>(`/publish/extensions/${slug}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    })

    // Update in local state
    const index = extensions.value.findIndex((e: PublisherExtension) => e.slug === slug)
    if (index !== -1) {
      extensions.value[index] = result.extension
    }

    return result.extension
  }

  async function deleteExtension(slug: string) {
    await fetchApi(`/publish/extensions/${slug}`, {
      method: 'DELETE'
    })

    extensions.value = extensions.value.filter((e: PublisherExtension) => e.slug !== slug)
  }

  async function uploadExtensionIcon(slug: string, file: File) {
    const formData = new FormData()
    formData.append('icon', file)

    return fetchApi<{ iconUrl: string }>(`/publish/extensions/${slug}/icon`, {
      method: 'POST',
      body: formData
    })
  }

  async function uploadExtensionBundle(slug: string, file: File, version: string, manifest?: Record<string, unknown>) {
    const formData = new FormData()
    formData.append('bundle', file)
    formData.append('version', version)
    if (manifest) {
      formData.append('manifest', JSON.stringify(manifest))
    }

    return fetchApi<{ version: { id: string; version: string } }>(`/publish/extensions/${slug}/bundle`, {
      method: 'POST',
      body: formData
    })
  }

  async function uploadMarketplaceImage(slug: string, file: File) {
    const formData = new FormData()
    formData.append('image', file)

    return fetchApi<{ url: string }>(`/publish/extensions/${slug}/images`, {
      method: 'POST',
      body: formData
    })
  }

  // Public data actions (using SDK)
  async function fetchCategories() {
    const response = await getMarketplaceClient().listCategories()
    categories.value = response.categories
    return response.categories
  }

  async function fetchPublicExtensions(params?: ListExtensionsParams) {
    const response = await getMarketplaceClient().listExtensions(params)
    return response
  }

  async function fetchExtension(slug: string) {
    const extension = await getMarketplaceClient().getExtension(slug)
    return extension
  }

  async function getDownloadUrl(slug: string, version?: string) {
    return getMarketplaceClient().getDownloadUrl(slug, version)
  }

  async function listVersions(slug: string) {
    const response = await getMarketplaceClient().listVersions(slug)
    return response.versions
  }

  // Reviews (using SDK for listing, API for creating/updating)
  async function listReviews(slug: string, params?: ListReviewsParams) {
    const response = await getMarketplaceClient().listReviews(slug, params)
    return response
  }

  async function getMyReview(slug: string) {
    const data = await fetchApi<{ review: ExtensionReview | null }>(`/extensions/${slug}/reviews/me`)
    return data.review
  }

  async function createReview(slug: string, data: { rating: number; title?: string; content?: string }) {
    const result = await fetchApi<{ review: ExtensionReview }>(`/extensions/${slug}/reviews`, {
      method: 'POST',
      body: JSON.stringify(data)
    })
    return result.review
  }

  async function updateReview(slug: string, data: { rating?: number; title?: string; content?: string }) {
    const result = await fetchApi<{ review: ExtensionReview }>(`/extensions/${slug}/reviews/me`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    })
    return result.review
  }

  async function deleteReview(slug: string) {
    await fetchApi(`/extensions/${slug}/reviews/me`, {
      method: 'DELETE'
    })
  }

  // API Keys
  async function fetchApiKeys() {
    const data = await fetchApi<ListApiKeysResponse>('/publishers/me/api-keys')
    return data.apiKeys
  }

  async function createApiKey(name: string, expiresInDays = 90) {
    const result = await fetchApi<CreateApiKeyResponse>('/publishers/me/api-keys', {
      method: 'POST',
      body: JSON.stringify({ name, expiresInDays })
    })
    return result
  }

  async function deleteApiKey(keyId: string) {
    await fetchApi(`/publishers/me/api-keys/${keyId}`, {
      method: 'DELETE'
    })
  }

  return {
    // State
    client,
    user,
    session,
    loading,
    initialized,
    publisher,
    publisherLoadFailed,
    extensions,
    categories,
    descriptionDrafts,

    // Getters
    isAuthenticated,
    hasPublisher,
    accessToken,

    // Auth
    init,
    signIn,
    signUp,
    signOut,

    // Publisher
    fetchPublisher,
    createPublisher,
    updatePublisher,

    // Extensions
    fetchMyExtensions,
    createExtension,
    updateExtension,
    deleteExtension,
    uploadExtensionIcon,
    uploadExtensionBundle,
    uploadMarketplaceImage,

    // Public
    fetchCategories,
    fetchPublicExtensions,
    fetchExtension,
    getDownloadUrl,
    listVersions,

    // Reviews
    listReviews,
    getMyReview,
    createReview,
    updateReview,
    deleteReview,

    // API Keys
    fetchApiKeys,
    createApiKey,
    deleteApiKey,
  }
})
