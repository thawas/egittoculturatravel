
import 'server-only'
import type { Locale } from '@/i18n-config'
import { getLocalizations } from './data'

// This function now fetches UI translations from Firestore
// instead of reading from static JSON files.
export const getDictionary = async (locale: Locale) => {
    // Start with a complete, default dictionary structure.
    // This guarantees that the object shape is always correct.
    const dictionary: any = {
        navigation: {
            home: "Home",
            tours: "Tours",
            about: "About Us",
            testimonials: "Testimonials",
            contact: "Contact"
        },
        footer: {
            rights: "All rights reserved"
        },
        tour: {
            price_prefix: "Price",
            get_quote: "Get Quote",
            book_tour: "Book This Tour",
            popular_tours: "Popular Tours"
        },
        slider: {
            default_cta: "Explore"
        }
    };

    try {
        const localizations = await getLocalizations();
        
        localizations.forEach((loc) => {
            if (!loc.key) {
                console.warn(`Skipping localization document with id "${loc.id}" because it is missing a 'key'.`);
                return;
            }
            const keys = loc.key.split('.');
            let current = dictionary;
            keys.forEach((key, index) => {
                if (index === keys.length - 1) {
                    // Set the translation if it exists for the current locale, otherwise fallback to English.
                    current[key] = loc.translations?.[locale] || loc.translations?.['en'] || '';
                } else {
                    // Create nested objects if they don't exist.
                    current[key] = current[key] || {};
                    current = current[key];
                }
            });
        });

    } catch (error) {
        console.error(`Failed to fetch dictionary for locale "${locale}", using default fallback. Error:`, error);
        // The dictionary will already have the default values, so we can just return it.
    }

    return dictionary;
}
