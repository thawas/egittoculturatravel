

export type TranslatableString = {
  id: string;
  en: string;
  [key: string]: string;
};

export interface Tour {
  id: string;
  title: string | TranslatableString;
  slug: string;
  description: string | TranslatableString;
  itinerary: string; // JSON string
  price: number;
  duration: string;
  imageUrl: string; 
  metaTitle?: string | TranslatableString;
  metaDescription?: string | TranslatableString;
  keywords?: string | TranslatableString;
  createdAt?: string | null;
  // Deprecating complex fields not in schema
  gallery?: string[];
}

export interface Testimonial {
  id: string;
  authorName: string | TranslatableString;
  quote: string | TranslatableString;
  isVisible: boolean;
}

export interface Order {
  id:string;
  tourId: string;
  userId: string;
  orderDate: string;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
}

export interface Content {
    id: string;
    type: string;
    value: string | TranslatableString;
    altText?: string | TranslatableString;
}

export interface Currency {
  code: string;
  symbol: string;
  rate: number;
}

export interface SiteSettings {
    id: string;
    siteName: string;
    logoUrl: string;
    logoAltText: string;
    displaySiteName: boolean;
    contactEmail: string;
    contactPhone: string;
    address?: string;
    socialTwitter: string;
    socialFacebook: string;
    socialInstagram: string;
    socialYoutube: string;
    
    // i18n
    languages: string[];
    defaultLanguage: string;
    defaultCurrency: string;
    currencies: Currency[];

    // Theme
    topbarBackgroundColor: string;
    topbarFontColor: string;
    headerBackgroundColor: string;
    headerFontColor: string;
    footerBackgroundColor: string;
    footerFontColor: string;
    primaryColor: string;
    accentColor: string;
    backgroundColor: string;
    foregroundColor: string;

    // These are no longer part of settings, managed in their own collections if needed, but are not in the schema.
    destinations?: TranslatableString[];
    activities?: TranslatableString[];
    tripTypes?: TranslatableString[];
    difficulties?: TranslatableString[];
}

export interface Slider {
    id: string;
    imageUrl: string;
    title: string | TranslatableString;
    altText?: string | TranslatableString;
    description: string | TranslatableString;
    order: number;
    buttonText?: string | TranslatableString;
    buttonUrl?: string;
    overlayOpacity?: number;
    overlayColor?: string;
}

export interface Post {
  id: string;
  title: string | TranslatableString;
  slug: string;
  content: string | TranslatableString;
  author: string | TranslatableString;
  imageUrl: string;
  publishedAt: string | null;
  isPublished: boolean;
  metaTitle?: string | TranslatableString;
  metaDescription?: string | TranslatableString;
  keywords?: string | TranslatableString;
}

export interface Subscriber {
  id: string;
  email: string;
  subscribedAt: string;
}
