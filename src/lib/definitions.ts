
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
    itinerary?: ItineraryItem[] | string;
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
    createdAt?: any;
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

export interface Settings {
    id: string;
    siteName: string;
    logoUrl: string;
    contactEmail: string;
    phoneNumber: string;
    defaultLanguage: (typeof i18n.locales)[number];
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
}
