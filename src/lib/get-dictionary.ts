
import type { Locale } from '@/i18n-config'

// @ts-ignore
const dictionaries = {
  en: () => import('@/dictionaries/en.json').then((module) => module.default),
  it: () => import('@/dictionaries/it.json').then((module) => module.default),
  ar: () => import('@/dictionaries/ar.json').then((module) => module.default),
  fr: () => import('@/dictionaries/fr.json').then((module) => module.default),
  es: () => import('@/dictionaries/es.json').then((module) => module.default),
}

export const getDictionary = async (locale: Locale) => {
    const dictionaryLoader = dictionaries[locale] || dictionaries.en;
    try {
        return await dictionaryLoader();
    } catch (error) {
        console.error(`Failed to load dictionary for locale "${locale}", falling back to 'en'.`, error);
        return await dictionaries.en();
    }
}
