
// This is a placeholder for type definitions until they can be dynamically generated
export type Locale = 'en' | 'it' | 'ar' | 'fr' | string;

export const i18n = {
    defaultLocale: 'en',
    locales: ['en', 'it', 'ar', 'fr'],
} as const;
