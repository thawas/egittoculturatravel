export interface Tour {
  id: number;
  title: string;
  slug: string;
  description: string;
  itinerary: { day: number; title: string; description: string }[];
  price: number;
  duration: string;
  imageUrl: string;
  gallery: string[];
}

export interface Testimonial {
  id: number;
  author_name: string;
  quote: string;
  is_visible: boolean;
}
