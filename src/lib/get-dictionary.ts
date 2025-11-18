import type { Locale } from '@/i18n-config'

// We enumerate all dictionaries here for better linting and typescript support
// We also get the default import for cleaner types
const dictionaries = {
  en: () => import('@/dictionaries/en.json').then((module) => module.default),
  it: () => import('@/dictionaries/it.json').then((module) => module.default),
  ar: () => import('@/dictionaries/ar.json').then((module) => module.default),
  fr: () => import('@/dictionaries/fr.json').then((module) => module.default),
}

export const getDictionary = async (locale: Locale) => {
    const loader = dictionaries[locale] || dictionaries.en;
    try {
        return await loader();
    } catch (error) {
        console.error(`Dictionary for locale "${locale}" not found, falling back to "en".`, error);
        return dictionaries.en();
    }
}
