

import type { Tour, Testimonial, Order, Content, SiteSettings, Slider, Post } from './types';
import { collection, getDocs, doc, getDoc, query, where, Timestamp, orderBy } from 'firebase/firestore';
import { firestore } from '@/firebase/lib';

function serializeFirestoreDate(timestamp: any): string | null {
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate().toISOString();
    }
     if (timestamp && typeof timestamp.toDate === 'function') {
        return timestamp.toDate().toISOString();
    }
    // Handle cases where it might already be a string or another type
    if (typeof timestamp === 'string') {
        return timestamp;
    }
    return null;
}


function tourFromDoc(doc: any): Tour {
    const data = doc.data();
    const tour = { id: doc.id, ...data } as Tour;
    
    tour.createdAt = serializeFirestoreDate(tour.createdAt);

    const galleryImages = placeholderImages.gallery[tour.slug as keyof typeof placeholderImages.gallery] || [];
    const inclusions = includedNotIncluded[tour.slug as keyof typeof includedNotIncluded] || { included: [], notIncluded: [] };
    
    return {
        ...tour,
        gallery: galleryImages,
        included: inclusions.included,
        notIncluded: inclusions.notIncluded,
        durationDays: parseInt(tour.duration.split(" ")[0]) || 0
    }
}

function orderFromDoc(doc: any): Order {
    const data = doc.data();
    const order = { id: doc.id, ...data } as Order;
    order.orderDate = serializeFirestoreDate(order.orderDate) || new Date().toISOString();
    return order;
}

function testimonialFromDoc(doc: any): Testimonial {
    const data = doc.data();
    return { id: doc.id, ...data } as Testimonial;
}


function contentFromDoc(doc: any): Content {
    const data = doc.data();
    return { id: doc.id, ...data } as Content;
}

function settingsFromDoc(doc: any): SiteSettings {
    const data = doc.data();
    return { id: doc.id, ...data } as SiteSettings;
}

function sliderFromDoc(doc: any): Slider {
    const data = doc.data();
    return { id: doc.id, ...data } as Slider;
}

function postFromDoc(doc: any): Post {
    const data = doc.data();
    const post = { id: doc.id, ...data } as Post;
    post.publishedAt = serializeFirestoreDate(post.publishedAt);
    return post;
}


// This function now fetches tours directly from Firestore
export async function getTours(): Promise<Tour[]> {
  try {
    const toursCollection = collection(firestore, 'tours');
    const tourSnapshot = await getDocs(toursCollection);
    return tourSnapshot.docs.map(tourFromDoc);
  } catch (error) {
    console.error("Error fetching tours:", error);
    return [];
  }
}

export async function getTourBySlug(slug: string): Promise<Tour | undefined> {
  try {
    const toursCollection = collection(firestore, 'tours');
    const q = query(toursCollection, where("slug", "==", slug));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return undefined;
    }

    const tourDoc = querySnapshot.docs[0];
    return tourFromDoc(tourDoc);

  } catch (error) {
    console.error(`Error fetching tour by slug ${slug}:`, error);
    return undefined;
  }
}

export async function getOrders(): Promise<Order[]> {
    try {
        const ordersCollection = collection(firestore, 'orders');
        const orderSnapshot = await getDocs(ordersCollection);
        return orderSnapshot.docs.map(orderFromDoc);
    } catch (error) {
        console.error("Error fetching orders:", error);
        return [];
    }
}

export async function getOrderById(id: string): Promise<Order | undefined> {
    try {
        const orderDoc = doc(firestore, 'orders', id);
        const orderSnapshot = await getDoc(orderDoc);
        if (orderSnapshot.exists()) {
            return orderFromDoc(orderSnapshot);
        }
        return undefined;
    } catch (error) {
        console.error(`Error fetching order by ID ${id}:`, error);
        return undefined;
    }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const testimonialsCollection = collection(firestore, 'testimonials');
    const q = query(testimonialsCollection, where("isVisible", "==", true));
    const testimonialSnapshot = await getDocs(q);
    return testimonialSnapshot.docs.map(testimonialFromDoc);
  } catch (error) {
    console.error("Error fetching testimonials:", error);
    return [];
  }
}

export async function getTestimonialById(id: string): Promise<Testimonial | undefined> {
    try {
        const testimonialDoc = doc(firestore, 'testimonials', id);
        const testimonialSnapshot = await getDoc(testimonialDoc);
        if (testimonialSnapshot.exists()) {
            return testimonialFromDoc(testimonialSnapshot);
        }
        return undefined;
    } catch (error) {
        console.error(`Error fetching testimonial by ID ${id}:`, error);
        return undefined;
    }
}


export async function getContent(): Promise<Content[]> {
    try {
        const contentCollection = collection(firestore, 'content');
        const contentSnapshot = await getDocs(contentCollection);
        return contentSnapshot.docs.map(contentFromDoc);
    } catch (error) {
        console.error("Error fetching content:", error);
        return [];
    }
}

export async function getContentItem(type: string): Promise<Content> {
    try {
        const contentCollection = collection(firestore, 'content');
        const q = query(contentCollection, where("type", "==", type));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            const contentDoc = querySnapshot.docs[0];
            return contentFromDoc(contentDoc);
        }
    } catch (error) {
        console.error(`Error fetching content by type ${type}:`, error);
    }
    // Return a default placeholder if not found or on error
    return {
        id: type,
        type: type,
        value: 'https://picsum.photos/seed/placeholder/1200/800'
    };
}


export async function getSettings(): Promise<SiteSettings> {
    try {
        const settingsDoc = doc(firestore, 'settings', 'site');
        const settingsSnapshot = await getDoc(settingsDoc);
        if (settingsSnapshot.exists()) {
            return settingsFromDoc(settingsSnapshot);
        }
        // Return default settings if not found
        return {
            id: 'site',
            contactEmail: 'contact@example.com',
            contactPhone: '+1 (123) 456-7890',
            address: '123 Example Street, City, Country',
            socialTwitter: '',
            socialFacebook: '',
            socialInstagram: '',
            socialYoutube: '',
        };
    } catch (error) {
        console.error("Error fetching settings:", error);
        // Return default settings on error
        return {
            id: 'site',
            contactEmail: 'contact@example.com',
            contactPhone: '+1 (123) 456-7890',
            address: '123 Example Street, City, Country',
            socialTwitter: '',
            socialFacebook: '',
            socialInstagram: '',
            socialYoutube: '',
        };
    }
}

export async function getSliders(): Promise<Slider[]> {
    try {
        const slidersCollection = collection(firestore, 'sliders');
        const q = query(slidersCollection, orderBy("order"));
        const sliderSnapshot = await getDocs(q);
        return sliderSnapshot.docs.map(sliderFromDoc);
    } catch (error) {
        console.error("Error fetching sliders:", error);
        return [];
    }
}

export async function getSliderById(id: string): Promise<Slider | undefined> {
    try {
        const sliderDoc = doc(firestore, 'sliders', id);
        const sliderSnapshot = await getDoc(sliderDoc);
        if (sliderSnapshot.exists()) {
            return sliderFromDoc(sliderSnapshot);
        }
        return undefined;
    } catch (error) {
        console.error(`Error fetching slider by ID ${id}:`, error);
        return undefined;
    }
}

export async function getPosts(): Promise<Post[]> {
    const postsCollection = collection(firestore, 'posts');
    const q = query(postsCollection, where("isPublished", "==", true), orderBy("publishedAt", "desc"));
    const postSnapshot = await getDocs(q).catch((error) => {
        if (error.code === 'permission-denied') {
            throw new Error(
                'Firestore Security Rules are denying access to the posts collection. ' +
                'Ensure that public, unauthenticated users have permission to read documents ' +
                'from the "posts" collection where "isPublished" is true.'
            );
        }
        throw error;
    });
    return postSnapshot.docs.map(postFromDoc);
}

export async function getAllPostsForAdmin(): Promise<Post[]> {
  try {
    const postsCollection = collection(firestore, 'posts');
    const q = query(postsCollection, orderBy("publishedAt", "desc"));
    const postSnapshot = await getDocs(q);
    return postSnapshot.docs.map(postFromDoc);
  } catch (error) {
    console.error("Error fetching all posts for admin:", error);
    return [];
  }
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  try {
    const postsCollection = collection(firestore, 'posts');
    const q = query(postsCollection, where("slug", "==", slug), where("isPublished", "==", true));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return undefined;
    }

    const postDoc = querySnapshot.docs[0];
    return postFromDoc(postDoc);

  } catch (error) {
    console.error(`Error fetching post by slug ${slug}:`, error);
    return undefined;
  }
}

export async function getPostById(id: string): Promise<Post | undefined> {
    try {
        const postDoc = doc(firestore, 'posts', id);
        const postSnapshot = await getDoc(postDoc);
        if (postSnapshot.exists()) {
            return postFromDoc(postSnapshot);
        }
        return undefined;
    } catch (error) {
        console.error(`Error fetching post by ID ${id}:`, error);
        return undefined;
    }
}


// Mock data for inclusions, as it's not in the DB
const includedNotIncluded = {
  "the-grand-pyramids-discovery": {
    included: ["9 nights accommodation", "Domestic flights (Cairo-Luxor, Aswan-Cairo)", "Nile cruise", "Most meals", "All entrance fees to sites", "Egyptologist guide"],
    notIncluded: ["International airfare", "Visa for Egypt", "Travel insurance", "Optional tipping", "Some lunches and dinners"],
  },
  "nile-cruise-red-sea": {
    included: ["4-night Nile Cruise", "3 nights in Hurghada", "All transfers", "Breakfast daily, all-inclusive on cruise", "Guided tours in Luxor & Aswan", "Desert Safari"],
    notIncluded: ["International airfare", "Visa for Egypt", "Travel insurance", "Snorkeling equipment rental"],
  },
  "highlights-of-egypt": {
    included: ["6 nights accommodation", "Domestic flights (Cairo-Luxor-Cairo)", "Breakfast daily", "Entrance fees to all mentioned sites", "Nile dinner cruise", "Expert guide"],
    notIncluded: ["International airfare", "Visa for Egypt", "Travel insurance", "Lunches and some dinners"],
  },
  "western-desert-oases": {
    included: ["7 nights accommodation (hotels & camping)", "4x4 vehicle and driver", "All meals in the desert", "Camping equipment", "Entrance fees", "Guide"],
    notIncluded: ["International airfare", "Visa for Egypt", "Travel insurance", "Meals in cities"],
  }
};

const placeholderImages = {
  "gallery": {
    "the-grand-pyramids-discovery": [
      "https://picsum.photos/seed/pyramid1/1200/800",
      "https://picsum.photos/seed/pyramid2/1200/800",
      "https://picsum.photos/seed/pyramid3/1200/800"
    ],
    "nile-cruise-red-sea": [
      "https://picsum.photos/seed/nileCruise1/1200/800",
      "https://picsum.photos/seed/redSea2/1200/800",
      "https://picsum.photos/seed/nileCruise3/1200/800"
    ],
    "highlights-of-egypt": [
      "https://picsum.photos/seed/highlights1/1200/800",
      "https://picsum.photos/seed/highlights2/1200/800",
      "https://picsum.photos/seed/highlights3/1200/800"
    ],
    "western-desert-oases": [
      "https://picsum.photos/seed/desert1/1200/800",
      "https://picsum.photos/seed/desert2/1200/800",
      "https://picsum.photos/seed/desert3/1200/800"
    ]
  }
}


// Need a firestore instance for admin actions
export { firestore } from '@/firebase/lib';
