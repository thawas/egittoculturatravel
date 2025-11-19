
import { i18n } from "@/i18n-config";

export const currencies = ['usd', 'eur', 'egp'] as const;
export type Currency = (typeof currencies)[number];

export interface ItineraryItem {
    day: number;
    title: { [key: string]: string };
    description: { [key: string]: string };
}

export interface Tour {
    id: string;
    title: { [key: string]: string };
    slug: string;
    description: { [key: string]: string };
    price: { [key in Currency]?: number };
    duration_days: number;
    duration_nights: number;
    featuredImage?: string;
    gallery?: string[];
    itinerary?: ItineraryItem[] | string;
    categoryIds?: string[];
    seo?: {
        title: { [key: string]: string };
        metaDescription: { [key: string]: string };
        keywords: { [key: string]: string };
    };
}

export interface Post {
    id: string;
    title: { [key: string]: string };
    slug: { [key: string]: string };
    content: { [key: string]: string };
    featuredImage?: string;
    createdAt?: any;
}

export interface Category {
    id: string;
    name: { [key: string]: string };
    slug: string;
}

export interface Testimonial {
    id: string;
    name: string;
    location: string;
    avatarUrl?: string;
    comment: { [key: string]: string };
}

export interface Settings {
    id: string;
    siteName: string;
    logoUrl: string;
    contactEmail: string;
    phoneNumber: string;
}

export interface Localization {
    id: string;
    key: string;
    translations: { [key: string]: string };
}

export interface Slider {
    id: string;
    title: { [key: string]: string };
    subtitle: { [key: string]: string };
    imageUrl: string;
    link: string;
}
