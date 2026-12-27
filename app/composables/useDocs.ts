import { docsContent } from '~/docs/content'
import { docsLink, docsTextKey } from '~/docs/versions'

/**
 * Texts, content and links of the documentation version a page belongs to.
 *
 * Version and language come from the route of the page and not from the global state, so a page that is being
 * left keeps its own texts until the next one is there.
 */
export function useDocs() {
  const { t: translate } = useI18n()
  const route = useRoute()

  const version = computed(() => route.meta.docsVersion as string)
  const base = computed(() => route.meta.docsBase as string)
  const page = computed(() => route.meta.docsPage as string)
  const content = computed(() => docsContent(version.value))

  const t = (key: string, values: Record<string, unknown> = {}): string =>
    translate(`${docsTextKey(version.value)}.${key}`, values, { locale: docsRouteLocale(route.name) })
  const link = (to: string): string => docsLink(to, base.value)

  return { t, version, base, page, content, link }
}
