
export type TranslatableString = {
  [key: string]: string;
};

export interface Tour {
  id: string;
  title: string | TranslatableString;
  slug: string;
  description: string | TranslatableString;
  itinerary: string; // JSON string
  price: number;
  duration_days: number;
  duration_nights: number;
  imageUrl: string; 
  metaTitle?: string | TranslatableString;
  metaDescription?: string | TranslatableString;
  keywords?: string | TranslatableString;
  createdAt?: string | null;
  gallery?: string[];
  categoryIds?: string[];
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

export interface Category {
    id: string;
    type: 'destination' | 'activity' | 'tripType' | 'difficulty';
    name: TranslatableString;
}

export interface SiteSettings {
    id: string;
    siteName: string;
    logoUrl: string;
    logoAltText: string;
    footerLogoUrl?: string;
    displaySiteName: boolean;
    contactEmail: string;
    contactPhone: string;
    address?: string;
    socialTwitter: string;
    socialFacebook: string;
    socialInstagram: string;
    socialYoutube: string;
    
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
}

export interface LocalizationSettings {
    id: string;
    languages: string[];
    defaultLanguage: string;
    defaultCurrency: string;
    currencies: Currency[];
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
