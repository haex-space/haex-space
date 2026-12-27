/** The language of a route: the i18n module appends it to the name, as in `docs-sdk___de`. */
export const docsRouteLocale = (name: unknown): 'en' | 'de' => (String(name).endsWith('___de') ? 'de' : 'en')
