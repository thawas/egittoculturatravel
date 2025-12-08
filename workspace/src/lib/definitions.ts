
export type Direction = 'ltr' | 'rtl';

export type Currency = {
  id?: string;
  code: string;
  symbol: string;
  rate: number;
  published?: boolean;
};

export type Language = {
  id?: string;
  code: string;
  name: string;
  direction?: Direction;
  published?: boolean;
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
    slug: LocalizedString;
    description: LocalizedString;
    price?: number;
    priceCurrency?: string;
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
    isPublished?: boolean;
}

export interface Post {
    id: string;
    title: LocalizedString;
    slug: LocalizedString;
    content: LocalizedString;
    imageUrl?: string;
    author?: string;
    createdAt?: string;
    isPublished?: boolean;
    publishedAt?: string | null;
    seo?: {
        metaTitle?: LocalizedString;
        metaDescription?: LocalizedString;
        keywords?: LocalizedString;
    }
}

export interface Category {
    id: string;
    name: LocalizedString;
    slug: LocalizedString;
    description?: LocalizedString;
    imageUrl?: string;
    parentId?: string | null;
}

export interface Testimonial {
    id: string;
    authorName: LocalizedString;
    quote: LocalizedString;
    isVisible: boolean;
}

export interface AdminThemeSettings {
    accentColor?: string;
    accentForegroundColor?: string;
    backgroundColor?: string;
    foregroundColor?: string;
    buttonColor?: string;
    buttonTextColor?: string;
    buttonHoverColor?: string;
    buttonHoverTextColor?: string;
    switchColor?: string;
    switchUncheckedColor?: string;
}

export interface SiteSettings {
    siteName?: string;
    metaDescription?: string;
    displaySiteName?: boolean;
    logoUrl?: string;
    footerLogoUrl?: string;
    faviconUrl?: string;
    logoAltText?: string;
    contactEmail?: string;
    contactPhone?: string;
    address?: string;
    defaultLanguage?: string;
    defaultCurrency?: string;
    headerBackgroundColor?: string;
    headerFontColor?: string;
    headerHoverBackgroundColor?: string;
    headerHoverFontColor?: string;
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
    adminTheme?: AdminThemeSettings;
    
    // AI Settings now live here
    isAIAgentEnabled?: boolean;
    isContentCreationEnabled?: boolean;
    isTripPlannerEnabled?: boolean;
    aiTripTitle?: LocalizedString;
    aiTripDescription?: LocalizedString;
aiTripImageUrl?: string;
    parserModel?: string;
    parserPrompt?: string;
    architectModel?: string;
    architectPrompt?: string;
    translatorModel?: string;
    contentGeneratorModel?: string;
    seoGeneratorModel?: string;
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
    isPublished?: boolean;
}

export interface Subscriber {
    id: string;
    email: string;
    subscribedAt: string; // ISO string
}

export interface OrderLogEntry {
    timestamp: string; // ISO string
    userId: string;
    userEmail: string;
    action: string;
    comment?: string;
}

export type OrderStatus = 'inquiry' | 'pending' | 'confirmed' | 'cancelled';

export interface Order {
    id: string;
    tourId: string;
    tourName: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    numAdults: number;
    numChildren: number;
    departureCity?: string;
    travelDate: string; // ISO string
    message?: string;
    status: OrderStatus;
    createdAt: string; // ISO string
    history?: OrderLogEntry[];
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
    contactPhone?: string;
    roleId?: string; // e.g., 'admin', 'editor', or a custom role ID
}

export interface Role {
    id: string;
    name: string;
    permissions: string[];
    isActive: boolean;
}


export interface Content {
    id: string;
    key: string;
    value: LocalizedString;
}

export interface Visit {
    id: string;
    date: string; // YYYY-MM-DD
    count: number;
}

export interface GalleryAlbum {
    id: string;
    title: LocalizedString;
    description?: LocalizedString;
    createdAt?: string; // ISO string
    imageUrl?: string;
    categoryIds?: string[];
    imageCount?: number;
}

export interface GalleryImage {
    id: string;
    originalUrl: string;
    optimizedUrl?: string;
    thumbnailUrl?: string;
    externalUrlBackup?: string;
    title?: LocalizedString;
    altText?: LocalizedString;
    description?: LocalizedString;
    albumId?: string;
    categoryIds?: string[];
    tags?: string[];
    createdAt?: string; // ISO string
    width?: number;
    height?: number;
    fileSize?: number; // in bytes
}

export interface GalleryVideo {
    id: string;
    videoUrl?: string;
    youtubeUrl?: string;
    thumbnailUrl?: string;
    title: LocalizedString;
    description?: LocalizedString;
    albumId?: string;
    categoryIds?: string[];
    createdAt?: string; // ISO string
}

export interface ItineraryResult {
  itinerary: {
    title: string;
    description: string;
    days: {
      day: number;
      title: string;
      description: string;
      tourSuggestions: {
        title: string;
        slug: string;
      }[];
    }[];
  } | null;
  error: string | null;
}

export interface AIPromptSettings {
    isEnabled?: boolean;
    isContentCreationEnabled?: boolean;
    isTripPlannerEnabled?: boolean;
    aiTripTitle?: LocalizedString;
    aiTripDescription?: LocalizedString;
    aiTripImageUrl?: string;
    parserModel?: string;
    parserPrompt?: string;
    architectModel?: string;
    architectPrompt?: string;
    translatorModel?: string;
    contentGeneratorModel?: string;
    seoGeneratorModel?: string;
}

export interface AILog {
    id: string;
    timestamp: string;
    userId: string;
    userEmail: string;
    action: string;
    status: 'success' | 'failure';
    requestPayload: any;
    responsePayload?: any;
    error?: string;
    usage?: {
        inputTokens?: number;
        outputTokens?: number;
        totalTokens?: number;
    };
}

export interface ParserOutput {
  is_travel_request: boolean;
  response_message: string | null;
  destination: string | null;
  duration_days: number | null;
  travel_month: string | null;
  adults: number | null;
  children: number | null;
  budget_level: "Budget" | "Standard" | "Luxury" | null;
  interests: string[];
  pace: "Relaxed" | "Moderate" | "Packed" | null;
}

export interface ArchitectOutput {
  trip_title: string;
  summary: string;
  estimated_total_cost: string;
  itinerary: {
    day: number;
    date: string;
    theme: string;
    activities: {
      time_of_day: string;
      activity_name: string;
      description: string;
      location_coordinates: string;
      duration: string;
      tip?: string;
    }[];
  }[];
}
