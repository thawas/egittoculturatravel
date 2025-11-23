

// This is a placeholder for type definitions until they can be dynamically generated.
// IMPORTANT: Do NOT import this file into `src/lib/definitions.ts` or other files
// that are used by both server and client/edge environments. Doing so can cause
// build-time errors by creating a complex dependency graph.
export type Locale = 'en' | 'it' | 'ar' | 'fr' | 'es' | string;

export const i18n = {
    defaultLocale: 'en',
    locales: ['en', 'it', 'ar', 'fr', 'es'],
} as const;
