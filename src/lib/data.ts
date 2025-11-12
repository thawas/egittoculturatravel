

import type { Tour, Testimonial, Order, Content, SiteSettings, Slider, Post, Subscriber, LocalizationSettings, Category, TranslatableString } from './types';
import { collection, getDocs, doc, getDoc, query, where, Timestamp, orderBy, setDoc, writeBatch, Firestore, limit } from 'firebase/firestore';
import { getFirestoreInstance } from '@/firebase/lib';
import placeholderImages from '@/lib/placeholder-images.json';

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
        try {
            return new Date(timestamp).toISOString();
        } catch (e) {
            return null; // Invalid date string
        }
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

    return tour;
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
    subscriber.subscribedAt = serializeFirestoreDate(subscriber.subscribedAt) || new Date().toISOString();
    return subscriber;
}

function categoryFromDoc(docSnap: any): Category {
    const data = docSnap.data();
    return { id: docSnap.id, ...data } as Category;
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
    const tourSnapshot = await getDocs(toursCollection);
    
    const allTours = tourSnapshot.docs.map(tourFromDoc);

    const foundTour = allTours.find(tour => {
        if (typeof tour.slug === 'string') {
            return tour.slug === slug;
        }
        if (typeof tour.slug === 'object' && tour.slug !== null) {
            return Object.values(tour.slug).includes(slug);
        }
        return false;
    });

    return foundTour;

  } catch (error) {
    console.error(`Error fetching tour by slug ${slug}:`, error);
    return undefined;
  }
}

export async function getTourById(id: string): Promise<Tour | undefined> {
    if (!id) {
        console.error("getTourById called with invalid id");
        return undefined;
    }
    try {
        const firestore = getFirestoreInstance();
        const tourDoc = doc(firestore, 'tours', id);
        const tourSnapshot = await getDoc(tourDoc);
        if (tourSnapshot.exists()) {
            return tourFromDoc(tourSnapshot);
        }
        return undefined;
    } catch (error) {
        console.error(`Error fetching tour by ID ${id}:`, error);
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

const defaultContentMap: { [key: string]: string | {en: string, ar: string, it: string, fr: string} } = {
    'about-hero-image': placeholderImages.aboutHero.src,
    'about-mission-image': placeholderImages.aboutMission.src,
    'about-us-image': placeholderImages.about.src,
    'contact-image': placeholderImages.contact.src,
    'about-hero-title': {en: 'Our Passion for Egypt', ar: 'شغفنا بمصر', it: 'La Nostra Passione per l\'Egitto', fr: 'Notre Passion pour l\'Égypte'},
    'about-hero-subtitle': {en: 'Sharing the magic of our homeland, one journey at a time.', ar: 'نشارك سحر وطننا، رحلة تلو الأخرى.', it: 'Condividiamo la magia della nostra patria, un viaggio alla volta.', fr: 'Partager la magie de notre patrie, un voyage à la fois.'},
    'about-mission-title': {en: 'Our Mission', ar: 'مهمتنا', it: 'La Nostra Missione', fr: 'Notre Mission'},
    'about-mission-text-1': {en: 'At EgittoCultura, we are more than just a travel company...', ar: 'في EgittoCultura، نحن أكثر من مجرد شركة سفر...', it: 'A EgittoCultura, siamo più di una semplice compagnia di viaggi...', fr: 'Chez EgittoCultura, nous sommes plus qu\'une simple agence de voyage...'},
    'about-mission-text-2': {en: 'We believe in responsible, sustainable tourism...', ar: 'نحن نؤمن بالسياحة المسؤولة والمستدامة...', it: 'Crediamo in un turismo responsabile e sostenibile...', fr: 'Nous croyons en un tourisme responsable et durable...'},
    'about-why-us-title': {en: 'Why Journey With Us?', ar: 'لماذا تسافر معنا؟', it: 'Perché Viaggiare con Noi?', fr: 'Pourquoi Voyager Avec Nous ?'},
    'about-why-us-subtitle': {en: 'We pour our hearts into crafting experiences that are as unique as our travelers.', ar: 'نحن نصب قلوبنا في صياغة تجارب فريدة من نوعها مثل مسافرينا.', it: 'Mettiamo il cuore nel creare esperienze uniche come i nostri viaggiatori.', fr: 'Nous mettons tout notre cœur à créer des expériences aussi uniques que nos voyageurs.'},
    'about-expertise-title': {en: 'Local Expertise', ar: 'خبرة محلية', it: 'Competenza Locale', fr: 'Expertise Locale'},
    'about-expertise-text': {en: 'Our guides aren\'t just licensed Egyptologists...', ar: 'مرشدونا ليسوا مجرد علماء مصريات مرخصين...', it: 'Le nostre guide non sono solo egittologi autorizzati...', fr: 'Nos guides ne sont pas seulement des égyptologues agréés...'},
    'about-authentic-title': {en: 'Personalized & Authentic', ar: 'شخصية وأصيلة', it: 'Personalizzato e Autentico', fr: 'Personnalisé et Authentique'},
    'about-authentic-text': {en: 'We curate small-group tours that prioritize genuine interactions...', ar: 'نحن ننظم جولات لمجموعات صغيرة تعطي الأولوية للتفاعلات الحقيقية...', it: 'Curiamo tour per piccoli gruppi che danno priorità alle interazioni genuine...', fr: 'Nous organisons des visites en petits groupes qui privilégient les interactions authentiques...'},
    'about-sustainable-title': {en: 'Sustainable Travel', ar: 'سفر مستدام', it: 'Viaggio Sostenibile', fr: 'Voyage Durable'},
    'about-sustainable-text': {en: 'We are committed to responsible tourism...', ar: 'نحن ملتزمون بالسياحة المسؤولة...', it: 'Siamo impegnati in un turismo responsabile...', fr: 'Nous nous engageons pour un tourisme responsable...'},
    'about-cta-title': {en: 'Let\'s Begin Your Egyptian Story', ar: 'لنبدأ قصتك المصرية', it: 'Iniziamo la Tua Storia Egiziana', fr: 'Commençons Votre Histoire Égyptienne'},
    'about-cta-subtitle': {en: 'Ready to explore the wonders of ancient and modern Egypt?', ar: 'هل أنت مستعد لاستكشاف عجائب مصر القديمة والحديثة؟', it: 'Pronto a esplorare le meraviglie dell\'Egitto antico e moderno?', fr: 'Prêt à explorer les merveilles de l\'Égypte ancienne et moderne ?'},
    'plan-title': {en: 'AI-Powered Trip Planner', ar: 'مخطط الرحلات بالذكاء الاصطناعي', it: 'Pianificatore di Viaggio AI', fr: 'Planificateur de Voyage IA'},
    'plan-subtitle': {en: 'Describe your dream vacation in Egypt and let our intelligent travel planner create a customized day-by-day itinerary for you. Just tell us your destination, trip duration, and interests!', ar: 'صف إجازتك التي تحلم بها في مصر ودع مخطط السفر الذكي الخاص بنا ينشئ لك خط سير يومي مخصص. فقط أخبرنا وجهتك ومدة الرحلة واهتماماتك!', it: 'Descrivi la tua vacanza da sogno in Egitto e lascia che il nostro pianificatore di viaggi intelligente crei un itinerario giornaliero personalizzato per te. Dicci solo la tua destinazione, la durata del viaggio e i tuoi interessi!', fr: 'Décrivez vos vacances de rêve en Égypte et laissez notre planificateur de voyage intelligent créer un itinéraire personnalisé pour vous. Dites-nous simplement votre destination, la durée du voyage et vos intérêts!'}
};

const defaultCategories = {
    destination: [
        { en: 'Cairo', ar: 'القاهرة', it: 'Il Cairo', fr: 'Le Caire' },
        { en: 'Luxor', ar: 'الأقصر', it: 'Luxor', fr: 'Louxor' },
        { en: 'Aswan', ar: 'أسوان', it: 'Aswan', fr: 'Assouan' },
        { en: 'Red Sea', ar: 'البحر الأحمر', it: 'Mar Rosso', fr: 'Mer Rouge' },
        { en: 'Western Desert', ar: 'الصحراء الغربية', it: 'Deserto Occidentale', fr: 'Désert Occidental' }
    ],
    activity: [
        { en: 'History & Culture', ar: 'تاريخ وثقافة', it: 'Storia e Cultura', fr: 'Histoire et Culture' },
        { en: 'Nile Cruise', ar: 'رحلة نيلية', it: 'Crociera sul Nilo', fr: 'Croisière sur le Nil' },
        { en: 'Diving & Snorkeling', ar: 'غوص وسنوركلينج', it: 'Immersioni e Snorkeling', fr: 'Plongée et Snorkeling' },
        { en: 'Desert Safari', ar: 'سفاري في الصحراء', it: 'Safari nel Deserto', fr: 'Safari dans le Désert' },
        { en: 'Culinary', ar: 'فن الطهو', it: 'Culinaria', fr: 'Culinaire' }
    ],
    tripType: [
        { en: 'Family', ar: 'عائلي', it: 'Famiglia', fr: 'Famille' },
        { en: 'Honeymoon', ar: 'شهر عسل', it: 'Luna di Miele', fr: 'Lune de Miel' },
        { en: 'Solo Traveler', ar: 'مسافر منفرد', it: 'Viaggiatore Singolo', fr: 'Voyageur Solo' },
        { en: 'Luxury', ar: 'فاخر', it: 'Lusso', fr: 'Luxe' },
        { en: 'Adventure', ar: 'مغامرة', it: 'Avventura', fr: 'Aventure' }
    ],
    difficulty: [
        { en: 'Easy', ar: 'سهل', it: 'Facile', fr: 'Facile' },
        { en: 'Moderate', ar: 'متوسط', it: 'Moderato', fr: 'Modéré' },
        { en: 'Challenging', ar: 'صعب', it: 'Impegnativo', fr: 'Difficile' }
    ]
};


export async function getContentItem(type: string): Promise<Content> {
    const firestore = getFirestoreInstance();
    const defaultValue = defaultContentMap[type] || `Default value for ${type}`;
    const defaultContent = { id: type, type, value: defaultValue };

    try {
        const contentDocRef = doc(firestore, 'content', type);
        const docSnap = await getDoc(contentDocRef);
        
        if (docSnap.exists()) {
            return contentFromDoc(docSnap);
        } else {
             return defaultContent;
        }
    } catch (error) {
        console.error(`Error fetching content by type ${type}:`, error);
        return defaultContent;
    }
}

export async function seedDefaultContent(db: Firestore) {
    try {
        const batch = writeBatch(db);

        for (const [key, value] of Object.entries(defaultContentMap)) {
            const docRef = doc(db, 'content', key);
            batch.set(docRef, { type: key, value: value }, { merge: true });
        }

        for (const [type, names] of Object.entries(defaultCategories)) {
            for (const name of names) {
                // Using a simplified version of the name for the ID
                const id = `${type}-${name.en.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`;
                const categoryRef = doc(db, 'categories', id);
                batch.set(categoryRef, { type, name }, { merge: true });
            }
        }


        const settingsDocRef = doc(db, 'settings', 'site');
        const defaultSettings: Omit<SiteSettings, 'id'> = {
            siteName: 'EgittoCultura',
            logoUrl: 'https://egittoculturatravel.com/wp-content/uploads/2025/04/Logo-WIDE-02-e1743588245911.png',
            logoAltText: 'EgittoCultura Logo',
            footerLogoUrl: 'https://egittoculturatravel.com/wp-content/uploads/2025/04/Logo-WIDE-02-e1743588245911.png',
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
        };
        batch.set(settingsDocRef, defaultSettings, { merge: true });
        
        const localizationDocRef = doc(db, 'localization', 'site');
        const defaultLocalization: Omit<LocalizationSettings, 'id'> = {
            languages: ['en', 'ar', 'it', 'fr'],
            defaultLanguage: 'en',
            defaultCurrency: 'USD',
            currencies: [
                { code: 'USD', symbol: '$', rate: 1 },
                { code: 'EUR', symbol: '€', rate: 0.92 }
            ],
        };
        batch.set(localizationDocRef, defaultLocalization, { merge: true });

        await batch.commit();
        console.log("Default content and settings seed attempted successfully (non-destructive).");
    } catch (error) {
        console.error("FATAL: Error seeding default data with writeBatch:", error);
        throw error;
    }
}

export async function getSiteSettings(): Promise<SiteSettings> {
    const defaultSettings: SiteSettings = {
        id: 'site',
        siteName: 'EgittoCultura',
        logoUrl: '/images/logo.png',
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
    };

    try {
        const firestore = getFirestoreInstance();
        const settingsDoc = doc(firestore, 'settings', 'site');
        const settingsSnapshot = await getDoc(settingsDoc);
        if (settingsSnapshot.exists()) {
            // Safely merge fetched data with defaults
            const fetchedData = settingsSnapshot.data() as Partial<SiteSettings>;
            return { ...defaultSettings, ...fetchedData, id: 'site' };
        }
        // If doc doesn't exist, return defaults
        return defaultSettings;
    } catch (error) {
        console.error("Error fetching site settings, returning default values:", error);
        return defaultSettings;
    }
}

export async function getLocalizationSettings(): Promise<LocalizationSettings> {
    const defaultLocalization: LocalizationSettings = {
        id: 'site',
        languages: ['en'],
        defaultLanguage: 'en',
        defaultCurrency: 'USD',
        currencies: [
            { code: 'USD', symbol: '$', rate: 1 },
            { code: 'EUR', symbol: '€', rate: 0.92 }
        ],
    };

    try {
        const firestore = getFirestoreInstance();
        const locDoc = doc(firestore, 'localization', 'site');
        const locSnapshot = await getDoc(locDoc);
        if (locSnapshot.exists()) {
             const data = locSnapshot.data() as Partial<LocalizationSettings>;
             return { ...defaultLocalization, ...data, id: 'site' };
        }
        return defaultLocalization;
    } catch (error) {
        console.error("Error fetching localization settings, returning default values:", error);
        return defaultLocalization;
    }
}

export async function getCategories(): Promise<Category[]> {
    try {
        const firestore = getFirestoreInstance();
        const categoriesCollection = collection(firestore, 'categories');
        const categorySnapshot = await getDocs(categoriesCollection);
        return categorySnapshot.docs.map(categoryFromDoc);
    } catch (error) {
        console.error("Error fetching categories:", error);
        return [];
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
    const q = query(postsCollection, where("isPublished", "==", true), orderBy("publishedAt", "desc"));
    const postSnapshot = await getDocs(q);
    return postSnapshot.docs.map(postFromDoc);
  } catch (error) {
    console.error("Error fetching published posts:", error);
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
    const postSnapshot = await getDocs(postsCollection);
    
    const allPosts = postSnapshot.docs.map(postFromDoc);

    const foundPost = allPosts.find(post => {
        if (typeof post.slug === 'string') {
            return post.slug === slug;
        }
        if (typeof post.slug === 'object' && post.slug !== null) {
            return Object.values(post.slug).includes(slug);
        }
        return false;
    });

    return foundPost;

  } catch (error) {
    console.error(`Error fetching post by slug ${slug}:`, error);
    return undefined;
  }
}

export async function getPostById(id: string): Promise<Post | undefined> {
    if (!id) {
        console.error("getPostById called with invalid id");
        return undefined;
    }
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
