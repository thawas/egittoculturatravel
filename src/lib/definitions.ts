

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

export type LocalizedString = { [key: string]: string | undefined };


export interface ItineraryItem {
    day: number;
    title: LocalizedString;
    description: LocalizedString;
}

export interface Tour {
    id: string;
    title: LocalizedString;
    slug: string;
    description: LocalizedString;
    price?: number;
    duration_days: number;
    duration_nights: number;
    imageUrl?: string;
    gallery?: string[];
    itinerary?: ItineraryItem[] | string;
    categoryIds?: string[];
    metaTitle?: LocalizedString;
    metaDescription?: LocalizedString;
    keywords?: LocalizedString;
    included?: string[];
    notIncluded?: string[];
    createdAt?: string;
}

export interface Post {
    id: string;
    title: string;
    slug: string;
    content: string;
    imageUrl?: string;
    author?: string;
    createdAt?: string; // Should be ISO string
    isPublished?: boolean;
    publishedAt?: string | null; // Should be ISO string or null
    seo?: {
        metaTitle: string;
        metaDescription: string;
        keywords: string;
    };
}

export interface Category {
    id: string;
    name: LocalizedString;
    slug: string;
    parentId?: string | null;
}

export interface Testimonial {
    id: string;
    authorName: LocalizedString;
    quote: LocalizedString;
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
    aiTripTitle?: LocalizedString;
    aiTripDescription?: LocalizedString;
    aiTripImageUrl?: string;
}

export interface LocalizationString {
    id: string;
    key: string;
    value: LocalizedString;
}

export interface Slider {
    id: string;
    title: LocalizedString;
    description: LocalizedString;
    imageUrl: string;
    buttonUrl?: string;
    buttonText?: LocalizedString;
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

// This is no longer used for a page, but for key-value translations
export interface Content {
    id: string; // This will be the key, e.g., "about-hero-title"
    value: LocalizedString;
}

    