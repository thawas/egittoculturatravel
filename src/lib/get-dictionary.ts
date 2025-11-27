
import { Locale } from '@/i18n-config';
import { getLocalizationsClient } from './client-data';
import { Content } from './definitions';

// This function is now isomorphic and can run on client or server.
// It uses client-side data fetching.
export const getDictionary = async (locale: Locale) => {
    let firestoreContent: Content[] = [];
    try {
        // Use the client-side data fetching function
        firestoreContent = await getLocalizationsClient();
    } catch (error) {
        console.error("Could not fetch dynamic localizations, will use fallback JSON files.", error);
    }
    
    // Dynamically import the fallback JSON dictionary
    const fallbackDictionary = await import(`@/dictionaries/${locale}.json`).then((module) => module.default);

    if (!firestoreContent || firestoreContent.length === 0) {
        return fallbackDictionary;
    }

    // Convert Firestore content array to a nested object structure, similar to JSON files
    const dynamicDictionary = firestoreContent.reduce((acc, item) => {
        const keys = item.key.split('.');
        let currentLevel = acc;
        keys.forEach((key, index) => {
            if (index === keys.length - 1) {
                // Last key, assign the value for the current locale
                currentLevel[key] = item.value[locale] || item.value['en'] || ''; // Fallback to English
            } else {
                if (!currentLevel[key]) {
                    currentLevel[key] = {};
                }
                currentLevel = currentLevel[key];
            }
        });
        return acc;
    }, {} as any);

    // Deep merge dynamic dictionary on top of the fallback
    const mergeDeep = (target: any, source: any) => {
        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                if (!target[key]) {
                    Object.assign(target, { [key]: {} });
                }
                mergeDeep(target[key], source[key]);
            } else if (source[key] !== undefined) { // Ensure not to merge undefined values
                Object.assign(target, { [key]: source[key] });
            }
        }
        return target;
    }

    return mergeDeep(fallbackDictionary, dynamicDictionary);
};
