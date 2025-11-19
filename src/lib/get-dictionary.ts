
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
        tour: {
            price_prefix: "Price",
            get_quote: "Get Quote",
            book_tour: "Book This Tour",
            popular_tours: "Popular Tours",
            view_details: "View Details",
            days: "Days",
            nights: "Nights"
        },
        home: {
            hero: {
                subtitle: "Explore the wonders of ancient Egypt",
                title: "Travel, have fun and live a new and complete experience",
                search_placeholder: "Search for a tour...",
                search_button: "Search"
            },
            featured_tours: {
                title: "Featured Tours",
                description: "Discover our best-selling travel packages, carefully crafted to offer an unforgettable Egyptian experience. From the great pyramids of Giza to the hidden treasures of Luxor, embark on the adventure of a lifetime.",
                "view_all_button": "View All Tours"
            },
            dream_trip: {
                title: "Create your dream trip with Egitto Cultura Travel",
                description: "We specialize in creating custom tours tailored to your needs and desires. Whether you're looking for a family adventure, a deep historical exploration, or a luxurious Nile retreat, our experts will design the perfect journey for you.",
                "cta_button": "Contact Us to Plan"
            },
            activities: {
                title: "Browse Activities",
                description: "Enhance your Egyptian adventure with a range of exciting activities. Choose from thrilling desert safaris, serene Nile cruises, immersive cultural tours, and more."
            },
            prepare: {
                title: "Get Ready",
                "description": "Start exploring our packages and plan your dream trip to Egypt.",
                "cta_button": "Browse Packages"
            },
            discover: {
                "title": "Discover Egypt",
                "description": "Read our latest articles and travel tips from our experts to help you plan your next journey to the land of the pharaohs.",
                "read_more": "Read More",
                "view_all_button": "View All Articles"
            }
        },
        footer: {
            rights: "All rights reserved",
            description: "Your expert travel agency for custom tours in the heart of Egypt.",
            links: {
                "title": "Quick Links"
            },
            activities: {
                "title": "Activities",
                "desert_safari": "Desert Safari",
                "nile_cruise": "Nile Cruise",
                "historical_tours": "Historical Tours",
                "cultural_experiences": "Cultural Experiences"
            },
            contact: {
                "title": "Contact Us"
            }
        },
        slider: {
            "default_cta": "Explore"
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
