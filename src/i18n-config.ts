
export type Locale = 'en' | 'it' | 'ar' | 'fr' | 'es';

export const i18n = {
    defaultLocale: 'en',
    // The locales array will now be dynamically generated in the layout,
    // but we keep this here for type safety and as a fallback.
    locales: ['en', 'it', 'ar', 'fr', 'es'],
} as const;
