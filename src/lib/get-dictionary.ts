import 'server-only'
import type { Locale } from '@/i18n-config'
import { getLocalizations } from './data'

// This function now fetches UI translations from Firestore
// instead of reading from static JSON files.
export const getDictionary = async (locale: Locale) => {
    try {
        const localizations = await getLocalizations();
        const dictionary = localizations.reduce((acc, loc) => {
            if (!loc.key) {
                console.warn(`Skipping localization document with id "${loc.id}" because it is missing a 'key'.`);
                return acc;
            }
            const keys = loc.key.split('.');
            let current = acc;
            keys.forEach((key, index) => {
                if (index === keys.length - 1) {
                    current[key] = loc.translations?.[locale] || loc.translations?.['en'] || '';
                } else {
                    current[key] = current[key] || {};
                    current = current[key] as any;
                }
            });
            return acc;
        }, {} as any);
        
        // After building the dictionary, ensure it has the necessary structure.
        if (!dictionary.navigation) {
            dictionary.navigation = {
                home: "Home",
                tours: "Tours",
                about: "About Us",
                testimonials: "Testimonials",
                contact: "Contact"
            };
        }

        return dictionary;
    } catch (error) {
        console.error(`Failed to fetch dictionary for locale "${locale}":`, error);
        // Return a minimal fallback dictionary to prevent crashes
        return {
            navigation: {
                home: "Home",
                tours: "Tours",
                about: "About Us",
                testimonials: "Testimonials",
                contact: "Contact"
            }
        };
    }
}
