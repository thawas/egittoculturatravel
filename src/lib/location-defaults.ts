
import { Locale } from "@/i18n-config";

const countryToLang: Record<string, Locale> = {
    'IT': 'it',
    'DE': 'de', // Example if you add German
    'FR': 'fr',
    'ES': 'es',
    'GB': 'en',
    'US': 'en',
    'AE': 'ar',
    'SA': 'ar',
    'EG': 'ar',
};

export function getLangFromCountry(countryCode: string): Locale | null {
    return countryToLang[countryCode.toUpperCase()] || null;
}
