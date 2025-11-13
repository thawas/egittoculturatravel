export const i18n = {
  defaultLocale: 'en',
  locales: ['en', 'it', 'es', 'fr'],
} as const

export type Locale = (typeof i18n)['locales'][number]
