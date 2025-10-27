export interface Tour {
  id: string; // Changed to string for Firestore
  title: string;
  slug: string;
  description: string;
  itinerary: { day: number; title: string; description: string }[];
  price: number;
  duration: string;
  durationDays: number;
  imageUrl: string;
  gallery: string[];
  included: string[];
  notIncluded: string[];
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  createdAt?: any;
}

export interface Testimonial {
  id: number;
  author_name: string;
  quote: string;
  is_visible: boolean;
}
