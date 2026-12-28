import type { InstallMethods } from '~~/shared/utils/install-methods'

/**
 * The install commands of the latest stable release, as its install tests ran
 * them. The page holds none of its own; titles and descriptions live under
 * `installMethods.<platform>.<id>` in the i18n bundle.
 */
export async function useInstallMethods() {
  const { data, error, refresh } = await useFetch<InstallMethods>('/api/releases/install-methods')

  const methods = computed(() => data.value?.methods ?? [])
  const linux = computed(() =>
    methods.value.flatMap(({ id, platform, commands }) =>
      platform === 'linux' && commands ? [{ id, commands }] : []
    )
  )
  const homebrew = computed(() => methods.value.find((m) => m.id === 'homebrew')?.commands)

  return { linux, homebrew, failed: computed(() => !!error.value), refresh }
}
