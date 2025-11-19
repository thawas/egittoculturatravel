
import { i18n } from "@/i18n-config";

export const currencies = ['usd', 'eur', 'egp'] as const;
export type Currency = (typeof currencies)[number];

export interface ItineraryItem {
    day: number;
    title: { [key in (typeof i18n.locales)[number]]?: string };
    description: { [key in (typeof i18n.locales)[number]]?: string };
}

export interface Tour {
    id: string;
    title: { [key in (typeof i18n.locales)[number]]?: string };
    slug: string;
    description: { [key in (typeof i18n.locales)[number]]?: string };
    price: { [key in Currency]?: number | null };
    duration_days: number;
    duration_nights: number;
    featuredImage?: string;
    gallery?: string[];
    itinerary?: ItineraryItem[];
    categoryIds?: string[];
    seo?: {
        title: { [key in (typeof i18n.locales)[number]]?: string };
        metaDescription: { [key in (typeof i18n.locales)[number]]?: string };
        keywords: { [key in (typeof i18n.locales)[number]]?: string };
    };
}

export interface Post {
    id: string;
    title: { [key in (typeof i18n.locales)[number]]?: string };
    slug: string;
    content: { [key in (typeof i18n.locales)[number]]?: string };
    featuredImage?: string;
    author?: string;
    isPublished?: boolean;
    createdAt?: string; // Should be ISO string
    publishedAt?: string; // Should be ISO string
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string;
}

export interface Category {
    id: string;
    name: { [key in (typeof i18n.locales)[number]]?: string };
    slug: string;
}

export interface Testimonial {
    id: string;
    authorName: { [key in (typeof i18n.locales)[number]]?: string };
    quote: { [key in (typeof i18n.locales)[number]]?: string };
    isVisible: boolean;
}

export interface SiteSettings {
    siteName?: string;
    displaySiteName?: boolean;
    logoUrl?: string;
    logoAltText?: string;
    contactEmail?: string;
    contactPhone?: string;
    address?: string;
    defaultLanguage?: (typeof i18n.locales)[number];
    currency?: string;
    currencySymbol?: string;
    headerBackgroundColor?: string;
    headerFontColor?: string;
    topbarBackgroundColor?: string;
    topbarFontColor?: string;
    footerBackgroundColor?: string;
    footerFontColor?: string;
    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
    backgroundColor?: string;
    foregroundColor?: string;
    socialFacebook?: string;
    socialInstagram?: string;
    socialTwitter?: string;
    socialYoutube?: string;
}

export interface Localization {
    id: string;
    key: string;
    translations: { [key in (typeof i18n.locales)[number]]?: string };
}

export interface Slider {
    id: string;
    title: { [key in (typeof i18n.locales)[number]]?: string };
    subtitle: { [key in (typeof i18n.locales)[number]]?: string };
    imageUrl: string;
    link: string;
    callToAction: { [key in (typeof i18n.locales)[number]]?: string };
}
