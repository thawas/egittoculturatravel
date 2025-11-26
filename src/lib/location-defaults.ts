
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

const countryToCurrency: Record<string, string> = {
    'IT': 'EUR',
    'DE': 'EUR',
    'FR': 'EUR',
    'ES': 'EUR',
    'GB': 'GBP',
    'US': 'USD',
    'AE': 'AED',
    'SA': 'SAR',
    'EG': 'EGP',
};

export function getLangFromCountry(countryCode: string): Locale | null {
    return countryToLang[countryCode.toUpperCase()] || null;
}

export function getCurrencyFromCountry(countryCode: string): string | null {
    return countryToCurrency[countryCode.toUpperCase()] || null;
}
