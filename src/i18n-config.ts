
import { getLocalizationConfig } from './lib/data';

type I18nConfig = {
    defaultLocale: 'en';
    locales: string[];
}

// This function fetches the config and can be used to generate static paths
export const getI18nConfig = async (): Promise<I18nConfig> => {
    const localizationConfig = await getLocalizationConfig();
    const locales = localizationConfig?.languages?.map(lang => lang.code) || ['en'];
    
    return {
        defaultLocale: 'en', // Assuming 'en' is always the default
        locales: locales.length > 0 ? locales : ['en'],
    };
}

// This is a placeholder for type definitions until they can be dynamically generated
export type Locale = 'en' | 'it' | 'ar' | 'fr' | string;

export const i18n = {
    defaultLocale: 'en',
    locales: ['en', 'it', 'ar', 'fr'],
} as const;
