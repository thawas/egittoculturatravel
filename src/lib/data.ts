
import type { Tour, Testimonial, Order, Content } from './types';
import placeholderImages from './placeholder-images.json';
import { collection, getDocs, doc, getDoc, query, where, Timestamp } from 'firebase/firestore';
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


function tourFromDoc(doc: any) {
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

function contentFromDoc(doc: any): Content {
    const data = doc.data();
    return { id: doc.id, ...data } as Content;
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

export async function getContentById(id: string): Promise<Content | undefined> {
    try {
        const contentDoc = doc(firestore, 'content', id);
        const contentSnapshot = await getDoc(contentDoc);
        if (contentSnapshot.exists()) {
            return contentFromDoc(contentSnapshot);
        }
        return undefined;
    } catch (error) {
        console.error(`Error fetching content by ID ${id}:`, error);
        return undefined;
    }
}


const testimonials: Testimonial[] = [
  {
    id: 1,
    author_name: 'Maria S.',
    quote: 'Our trip to Egypt was a dream come true, thanks to EgittoCultura. The guides were exceptional, the hotels were top-notch, and the itinerary was perfectly planned. Seeing the Pyramids at sunrise was a moment I will never forget. A truly 5-star experience!',
    is_visible: true,
  },
  {
    id: 2,
    author_name: 'David L.',
    quote: 'The Nile cruise was the highlight of our vacation. The staff at EgittoCultura were professional and attentive to every detail from start to finish. We felt completely safe and well-cared-for throughout our journey. We highly recommend them to anyone wanting to explore Egypt.',
    is_visible: true,
  },
  {
    id: 3,
    author_name: 'Fatima Z.',
    quote: 'I booked the "Highlights of Egypt" tour and it was incredible. As a solo traveler, I appreciated how organized and safe everything was. Our guide, Mohammed, was a walking encyclopedia of Egyptian history. I learned so much and made new friends. Thank you!',
    is_visible: true,
  },
  {
    id: 4,
    author_name: 'Chen W.',
    quote: 'The desert safari was an adventure of a lifetime! EgittoCultura provided an authentic and thrilling experience. Camping in the White Desert was surreal and beautiful. I cannot recommend this unique tour enough. The logistics were flawless.',
    is_visible: true,
  },
];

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


export async function getTestimonials(): Promise<Testimonial[]> {
  return new Promise(resolve => setTimeout(() => resolve(testimonials.filter(t => t.is_visible)), 500));
}

// Need a firestore instance for admin actions
export { firestore } from '@/firebase/lib';
