

export type TranslatableString = {
  en: string;
  ar: string;
};

export interface Tour {
  id: string;
  title: string | TranslatableString;
  slug: string;
  description: string | TranslatableString;
  itinerary: any; // Can be string or object
  price: number;
  duration: string;
  durationDays: number;
  imageUrl: string; 
  gallery: string[];
  included: string[];
  notIncluded: string[];
  metaTitle?: string | TranslatableString;
  metaDescription?: string | TranslatableString;
  keywords?: string | TranslatableString;
  createdAt?: string | null;
}

export interface Testimonial {
  id: string;
  authorName: string;
  quote: string;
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
    value: string;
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

export interface Slider {
    id: string;
    imageUrl: string;
    title: string;
    description: string;
    order: number;
    buttonText?: string;
    buttonUrl?: string;
    overlayOpacity?: number;
    overlayColor?: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  author: string;
  imageUrl: string;
  publishedAt: string | null;
  isPublished: boolean;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
}

export interface Subscriber {
  id: string;
  email: string;
  subscribedAt: string;
}
