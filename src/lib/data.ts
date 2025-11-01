

import type { Tour, Testimonial, Order, Content, SiteSettings, Slider, Post, Subscriber } from './types';
import { collection, getDocs, doc, getDoc, query, where, Timestamp, orderBy, setDoc, writeBatch, Firestore, limit } from 'firebase/firestore';
import { getFirestoreInstance } from '@/firebase/lib';

// Helper to safely serialize Firestore Timestamps, whether they are from the server or client
function serializeFirestoreDate(timestamp: any): string | null {
    if (!timestamp) return null;
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate().toISOString();
    }
    if (timestamp && typeof timestamp.toDate === 'function') {
        return timestamp.toDate().toISOString();
    }
    if (typeof timestamp === 'string') {
        return new Date(timestamp).toISOString();
    }
    // Handle Firestore's object representation on the client before it's converted
    if (typeof timestamp === 'object' && timestamp.seconds !== undefined && timestamp.nanoseconds !== undefined) {
      return new Date(timestamp.seconds * 1000).toISOString();
    }
    return null;
}


function tourFromDoc(docSnap: any): Tour {
    const data = docSnap.data();
    const tour = { id: docSnap.id, ...data } as Tour;
    
    tour.createdAt = serializeFirestoreDate(tour.createdAt);

    if (!Array.isArray(tour.gallery)) {
        tour.gallery = tour.imageUrl ? [tour.imageUrl] : [];
    }
    if (tour.gallery.length === 0 && tour.imageUrl) {
        tour.gallery.push(tour.imageUrl);
    }
     if (tour.gallery.length > 0 && !tour.imageUrl) {
        tour.imageUrl = tour.gallery[0];
    }

    const inclusions = includedNotIncluded[tour.slug as keyof typeof includedNotIncluded] || { included: [], notIncluded: [] };
    
    return {
        ...tour,
        included: inclusions.included,
        notIncluded: inclusions.notIncluded,
        durationDays: parseInt(tour.duration?.split(" ")[0] || '0')
    }
}

function orderFromDoc(docSnap: any): Order {
    const data = docSnap.data();
    const order = { id: docSnap.id, ...data } as Order;
    order.orderDate = serializeFirestoreDate(order.orderDate) || new Date().toISOString();
    return order;
}

function testimonialFromDoc(docSnap: any): Testimonial {
    const data = docSnap.data();
    return { id: docSnap.id, ...data } as Testimonial;
}


function contentFromDoc(docSnap: any): Content {
    const data = docSnap.data();
    return { id: docSnap.id, ...data } as Content;
}

function settingsFromDoc(docSnap: any): SiteSettings {
    const data = docSnap.data();
    return { id: docSnap.id, ...data } as SiteSettings;
}

function sliderFromDoc(docSnap: any): Slider {
    const data = docSnap.data();
    return { id: docSnap.id, ...data } as Slider;
}

function postFromDoc(docSnap: any): Post {
    const data = docSnap.data();
    const post = { id: docSnap.id, ...data } as Post;
    post.publishedAt = serializeFirestoreDate(post.publishedAt);
    return post;
}

function subscriberFromDoc(docSnap: any): Subscriber {
    const data = docSnap.data();
    const subscriber = { id: docSnap.id, ...data } as Subscriber;
    subscriber.subscribedAt = serializeFirestoreDate(subscriber.subscribedAt);
    return subscriber;
}

// --- DATA FETCHING FUNCTIONS ---

export async function getTours(): Promise<Tour[]> {
  try {
    const firestore = getFirestoreInstance();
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
    const firestore = getFirestoreInstance();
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
        const firestore = getFirestoreInstance();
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
        const firestore = getFirestoreInstance();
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
    const firestore = getFirestoreInstance();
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
        const firestore = getFirestoreInstance();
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
        const firestore = getFirestoreInstance();
        const contentCollection = collection(firestore, 'content');
        const contentSnapshot = await getDocs(contentCollection);
        return contentSnapshot.docs.map(contentFromDoc);
    } catch (error)
    {
        console.error("Error fetching content:", error);
        return [];
    }
}

const defaultContentMap: { [key: string]: string | {en: string, ar: string, it: string} } = {
    'about-hero-image': 'https://picsum.photos/seed/about-hero/1200/600',
    'about-hero-title': {en: 'Our Passion for Egypt', ar: 'شغفنا بمصر', it: 'La Nostra Passione per l\'Egitto'},
    'about-hero-subtitle': {en: 'Sharing the magic of our homeland, one journey at a time.', ar: 'نشارك سحر وطننا، رحلة تلو الأخرى.', it: 'Condividiamo la magia della nostra patria, un viaggio alla volta.'},
    'about-mission-image': 'https://picsum.photos/seed/about-mission/800/600',
    'about-mission-title': {en: 'Our Mission', ar: 'مهمتنا', it: 'La Nostra Missione'},
    'about-mission-text-1': {en: 'At EgittoCultura, we are more than just a travel company...', ar: 'في EgittoCultura، نحن أكثر من مجرد شركة سفر...', it: 'A EgittoCultura, siamo più di una semplice compagnia di viaggi...'},
    'about-mission-text-2': {en: 'We believe in responsible, sustainable tourism...', ar: 'نحن نؤمن بالسياحة المسؤولة والمستدامة...', it: 'Crediamo in un turismo responsabile e sostenibile...'},
    'about-why-us-title': {en: 'Why Journey With Us?', ar: 'لماذا تسافر معنا؟', it: 'Perché Viaggiare con Noi?'},
    'about-why-us-subtitle': {en: 'We pour our hearts into crafting experiences that are as unique as our travelers.', ar: 'نحن نصب قلوبنا في صياغة تجارب فريدة من نوعها مثل مسافرينا.', it: 'Mettiamo il cuore nel creare esperienze uniche come i nostri viaggiatori.'},
    'about-expertise-title': {en: 'Local Expertise', ar: 'خبرة محلية', it: 'Competenza Locale'},
    'about-expertise-text': {en: 'Our guides aren\'t just licensed Egyptologists...', ar: 'مرشدونا ليسوا مجرد علماء مصريات مرخصين...', it: 'Le nostre guide non sono solo egittologi autorizzati...'},
    'about-authentic-title': {en: 'Personalized & Authentic', ar: 'شخصية وأصيلة', it: 'Personalizzato e Autentico'},
    'about-authentic-text': {en: 'We curate small-group tours that prioritize genuine interactions...', ar: 'نحن ننظم جولات لمجموعات صغيرة تعطي الأولوية للتفاعلات الحقيقية...', it: 'Curiamo tour per piccoli gruppi che danno priorità alle interazioni genuine...'},
    'about-sustainable-title': {en: 'Sustainable Travel', ar: 'سفر مستدام', it: 'Viaggio Sostenibile'},
    'about-sustainable-text': {en: 'We are committed to responsible tourism...', ar: 'نحن ملتزمون بالسياحة المسؤولة...', it: 'Siamo impegnati in un turismo responsabile...'},
    'about-cta-title': {en: 'Let\'s Begin Your Egyptian Story', ar: 'لنبدأ قصتك المصرية', it: 'Iniziamo la Tua Storia Egiziana'},
    'about-cta-subtitle': {en: 'Ready to explore the wonders of ancient and modern Egypt?', ar: 'هل أنت مستعد لاستكشاف عجائب مصر القديمة والحديثة؟', it: 'Pronto a esplorare le meraviglie dell\'Egitto antico e moderno?'},
    'contact-image': 'https://picsum.photos/seed/contact-page/800/600',
    'plan-title': {en: 'AI-Powered Trip Planner', ar: 'مخطط الرحلات بالذكاء الاصطناعي', it: 'Pianificatore di Viaggio AI'},
    'plan-subtitle': {en: 'Describe your dream vacation in Egypt and let our intelligent travel planner create a customized day-by-day itinerary for you. Just tell us your destination, trip duration, and interests!', ar: 'صف إجازتك التي تحلم بها في مصر ودع مخطط السفر الذكي الخاص بنا ينشئ لك خط سير يومي مخصص. فقط أخبرنا وجهتك ومدة الرحلة واهتماماتك!', it: 'Descrivi la tua vacanza da sogno in Egitto e lascia che il nostro pianificatore di viaggi intelligente crei un itinerario giornaliero personalizzato per te. Dicci solo la tua destinazione, la durata del viaggio e i tuoi interessi!'}
};

export async function getContentItem(type: string): Promise<Content> {
    const firestore = getFirestoreInstance();
    try {
        const contentDocRef = doc(firestore, 'content', type);
        const docSnap = await getDoc(contentDocRef);
        
        if (docSnap.exists()) {
            return contentFromDoc(docSnap);
        } else {
             const defaultValue = defaultContentMap[type] || `Default value for ${type}`;
             return { id: type, type, value: defaultValue };
        }
    } catch (error) {
        console.error(`Error fetching content by type ${type}:`, error);
        const defaultValueOnError = defaultContentMap[type] || `Error loading value for ${type}`;
         return {
            id: type,
            type: type,
            value: defaultValueOnError
        };
    }
}

export async function seedDefaultContent(db: Firestore) {
    try {
        const batch = writeBatch(db);

        // Atomically create all content documents if they don't exist.
        // Using { merge: true } makes this operation idempotent and non-destructive.
        for (const [key, value] of Object.entries(defaultContentMap)) {
            const docRef = doc(db, 'content', key);
            batch.set(docRef, { type: key, value: value }, { merge: true });
        }

        // Atomically create the settings document if it doesn't exist.
        const settingsDocRef = doc(db, 'settings', 'site');
        const defaultSettings: Omit<SiteSettings, 'id'> = {
            siteName: 'EgittoCultura',
            logoUrl: 'https://hawasdesign.com/wp-content/uploads/2019/07/Hawas-websitec-2-e1606216300176.png',
            logoAltText: 'EgittoCultura Logo',
            displaySiteName: true,
            contactEmail: 'contact@egittocultura.com',
            contactPhone: '+20 123 456 7890',
            address: '123 Nile Street, Cairo, Egypt',
            socialTwitter: 'https://twitter.com/egittocultura',
            socialFacebook: 'https://facebook.com/egittocultura',
            socialInstagram: 'https://instagram.com/egittocultura',
            socialYoutube: 'https://youtube.com/egittocultura',
            primaryColor: '#1A2B48',
            accentColor: '#D1A14D',
            backgroundColor: '#FFFFFF',
            foregroundColor: '#1A2B48',
            topbarBackgroundColor: '#1A2B48',
            topbarFontColor: '#FFFFFF',
            headerBackgroundColor: '#FFFFFF',
            headerFontColor: '#1A2B48',
            footerBackgroundColor: '#1A2B48',
            footerFontColor: '#FFFFFF',
            languages: ['en', 'ar', 'it'],
            defaultLanguage: 'en',
            defaultCurrency: 'USD',
            currencies: [
                { code: 'USD', symbol: '$', rate: 1 },
                { code: 'EUR', symbol: '€', rate: 0.92 }
            ],
        };
        batch.set(settingsDocRef, defaultSettings, { merge: true });

        await batch.commit();
        console.log("Default content and settings seed attempted successfully (non-destructive).");
    } catch (error) {
        console.error("FATAL: Error seeding default data with writeBatch:", error);
        throw error; // Re-throw the error to be caught by the client
    }
}


export async function getSettings(): Promise<SiteSettings> {
    const defaultSettings: SiteSettings = {
        id: 'site',
        siteName: 'EgittoCultura',
        logoUrl: '',
        logoAltText: 'EgittoCultura Logo',
        displaySiteName: true,
        contactEmail: 'contact@example.com',
        contactPhone: '+1 (123) 456-7890',
        address: '123 Example Street, City, Country',
        socialTwitter: '',
        socialFacebook: '',
        socialInstagram: '',
        socialYoutube: '',
        primaryColor: '#1A2B48',
        accentColor: '#D1A14D',
        backgroundColor: '#FFFFFF',
        foregroundColor: '#1A2B48',
        topbarBackgroundColor: '#1A2B48',
        topbarFontColor: '#FFFFFF',
        headerBackgroundColor: '#FFFFFF',
        headerFontColor: '#1A2B48',
        footerBackgroundColor: '#1A2B48',
        footerFontColor: '#FFFFFF',
        languages: ['en', 'ar', 'it'],
        defaultLanguage: 'en',
        defaultCurrency: 'USD',
        currencies: [
            { code: 'USD', symbol: '$', rate: 1 },
            { code: 'EUR', symbol: '€', rate: 0.92 }
        ],
    };

    try {
        const firestore = getFirestoreInstance();
        const settingsDoc = doc(firestore, 'settings', 'site');
        const settingsSnapshot = await getDoc(settingsDoc);
        if (settingsSnapshot.exists()) {
            return { ...defaultSettings, ...settingsFromDoc(settingsSnapshot) };
        }
        return defaultSettings;
    } catch (error) {
        console.error("Error fetching settings:", error);
        return defaultSettings;
    }
}

export async function getSliders(): Promise<Slider[]> {
    try {
        const firestore = getFirestoreInstance();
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
        const firestore = getFirestoreInstance();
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
  try {
    const firestore = getFirestoreInstance();
    const postsCollection = collection(firestore, 'posts');
    const q = query(postsCollection, where("isPublished", "==", true));
    const postSnapshot = await getDocs(q);
    return postSnapshot.docs.map(postFromDoc);
  } catch (error) {
    if ((error as any).code === 'permission-denied') {
        console.error(
            'Firestore Security Rules are denying access to the posts collection. ' +
            'Ensure that public, unauthenticated users have permission to read documents ' +
            'from the "posts" collection where "isPublished" is true.'
        );
         throw new Error(
            'Firestore Security Rules are denying access to the posts collection. ' +
            'Ensure that public, unauthenticated users have permission to read documents ' +
            'from the "posts" collection where "isPublished" is true.'
        );
    }
    console.error("Error fetching posts:", error);
    return [];
  }
}


export async function getAllPostsForAdmin(): Promise<Post[]> {
  try {
    const firestore = getFirestoreInstance();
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
    const firestore = getFirestoreInstance();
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
        const firestore = getFirestoreInstance();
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

export async function getSubscribers(): Promise<Subscriber[]> {
    try {
        const firestore = getFirestoreInstance();
        const subscribersCollection = collection(firestore, 'subscribers');
        const q = query(subscribersCollection, orderBy('subscribedAt', 'desc'));
        const subscriberSnapshot = await getDocs(q);
        return subscriberSnapshot.docs.map(subscriberFromDoc);
    } catch (error) {
        console.error("Error fetching subscribers:", error);
        return [];
    }
}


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
