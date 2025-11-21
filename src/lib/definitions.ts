
import { i18n } from "@/i18n-config";

export type Currency = {
  id?: string;
  code: string;
  symbol: string;
  rate: number;
};

export type Language = {
  id?: string;
  code: string;
  name: string;
};

export type LocalizationConfig = {
  languages: Language[];
  currencies: Currency[];
}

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
    price?: number;
    duration_days: number;
    duration_nights: number;
    imageUrl?: string;
    gallery?: string[];
    itinerary?: ItineraryItem[] | string;
    categoryIds?: string[];
    metaTitle?: { [key in (typeof i18n.locales)[number]]?: string };
    metaDescription?: { [key in (typeof i18n.locales)[number]]?: string };
    keywords?: { [key in (typeof i18n.locales)[number]]?: string };
    included?: string[];
    notIncluded?: string[];
    createdAt?: string;
}

export interface Post {
    id: string;
    title: { [key in (typeof i18n.locales)[number]]?: string };
    slug: string;
    content: { [key in (typeof i18n.locales)[number]]?: string };
    featuredImage?: string;
    createdAt?: string; // Should be ISO string
    isPublished?: boolean;
    publishedAt?: string | null; // Should be ISO string or null
    seo?: {
        title: { [key in (typeof i18n.locales)[number]]?: string };
        metaDescription: { [key in (typeof i18n.locales)[number]]?: string };
        keywords: { [key in (typeof i18n.locales)[number]]?: string };
    };
}

export interface Category {
    id: string;
    name: { [key in (typeof i18n.locales)[number]]?: string };
    slug: string;
    parentId?: string | null;
}

export interface Testimonial {
    id: string;
    authorName: { [key in (typeof i18n.locales)[number]]?: string };
    quote: { [key in (typeof i18n.locales)[number]]?: string };
    isVisible: boolean;
}

export interface SiteSettings {
    siteName?: string;
    metaDescription?: string;
    displaySiteName?: boolean;
    logoUrl?: string;
    logoAltText?: string;
    contactEmail?: string;
    contactPhone?: string;
    address?: string;
    defaultLanguage?: string;
    defaultCurrency?: string;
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
    facebookPixelId?: string;
    googleAnalyticsId?: string;
    aiTripTitle?: { [key in (typeof i18n.locales)[number]]?: string };
    aiTripDescription?: { [key in (typeof i18n.locales)[number]]?: string };
    aiTripImageUrl?: string;
}

export interface LocalizationString {
    id: string;
    key: string;
    translations: { [key in (typeof i18n.locales)[number]]?: string };
}

export interface Slider {
    id: string;
    title: { [key in (typeof i18n.locales)[number]]?: string };
    description: { [key in (typeof i18n.locales)[number]]?: string };
    imageUrl: string;
    buttonUrl?: string;
    buttonText?: { [key in (typeof i18n.locales)[number]]?: string };
    order?: number;
    overlayColor?: string;
    overlayOpacity?: number;
}

export interface Subscriber {
    id: string;
    email: string;
    subscribedAt: string; // ISO string
}

export interface Order {
    id: string;
    tourId: string;
    tourName: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    numAdults: number;
    numChildren: number;
    travelDate: string; // ISO string
    message?: string;
    status: 'pending' | 'confirmed' | 'cancelled';
    createdAt: string; // ISO string
}

export interface Inquiry {
    id: string;
    name: string;
    email: string;
    phone: string;
    message: string;
    status: 'new' | 'read' | 'archived';
    createdAt: string; // ISO string
}


export interface UserProfile {
    uid: string;
    email: string;
    displayName: string;
    photoURL?: string;
    role: 'admin' | 'editor' | 'customer';
}
