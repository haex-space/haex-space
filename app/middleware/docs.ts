import { loadDocsContent, loadDocsTexts } from '~/docs/content'
import { docsTextKey } from '~/docs/versions'

/** Loads the version of a documentation page before it renders. The routes in `app/docs/routes.ts` ask for it. */
export default defineNuxtRouteMiddleware(async (to) => {
  const version = to.meta.docsVersion as string
  const locale = docsRouteLocale(to.name)
  const { $i18n } = useNuxtApp()

  const [namespace, key] = docsTextKey(version).split('.') as [string, string]
  const present = ($i18n.getLocaleMessage(locale) as Record<string, Record<string, unknown> | undefined>)[namespace]?.[key]
  const [texts] = await Promise.all([present ? undefined : loadDocsTexts(version, locale), loadDocsContent(version)])
  if (texts) $i18n.mergeLocaleMessage(locale, { [namespace]: { [key]: texts } })
})
