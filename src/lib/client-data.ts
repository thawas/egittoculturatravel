
'use client';
import { firestore } from '@/firebase/client';
import { collection, getDocs, doc, getDoc, query, where, limit, orderBy, Timestamp } from 'firebase/firestore';
import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency, LocalizationConfig, LocalizationString, UserProfile, Content } from "./definitions";


// This function is safe for both client and server, so it's placed here.
export function mapDocToData<T>(doc: { id: string, data: () => any }): T {
  const data = doc.data();

  // Helper to convert Timestamps
  const convertTimestamps = (data: any): any => {
    if (!data) return data;

    if (Array.isArray(data)) {
        return data.map(item => convertTimestamps(item));
    }

    if (data instanceof Timestamp) {
        return data.toDate().toISOString();
    }

    if (typeof data === 'object' && data !== null) {
        const newObj: { [key: string]: any } = {};
        for (const key in data) {
            if (Object.prototype.hasOwnProperty.call(data, key)) {
                newObj[key] = convertTimestamps(data[key]);
            }
        }
        return newObj;
    }

    return data;
  }
  
  const serializedData = convertTimestamps(data);

  return { id: doc.id, ...serializedData } as T;
}


export async function getToursClient(includeAll: boolean = false): Promise<Tour[]> {
  const toursCollection = collection(firestore, "tours");
  const toursQuery = query(toursCollection);
  try {
    const snapshot = await getDocs(toursQuery);
    if (snapshot.empty) {
      return [];
    }
    return snapshot.docs.map(doc => mapDocToData<Tour>(doc as any));
  } catch (e) {
    console.error("[client-data.ts] Firestore error getting tours:", e);
    return [];
  }
}

export async function getPostsClient(includeAll: boolean = false, limitNum?: number): Promise<Post[]> {
  let postsQuery = query(collection(firestore, "posts"));
  
  if (!includeAll) {
      postsQuery = query(postsQuery, where('isPublished', '==', true), orderBy("createdAt", "desc"));
  } else {
    postsQuery = query(postsQuery, orderBy("createdAt", "desc"));
  }
  
  if (limitNum) {
    postsQuery = query(postsQuery, limit(limitNum));
  }
  try {
    const snapshot = await getDocs(postsQuery);
    return snapshot.docs.map(doc => mapDocToData<Post>(doc as any));
  } catch (e) {
    console.error("[client-data.ts] Firestore error getting posts:", e);
    return [];
  }
}

export async function getSlidersClient(): Promise<Slider[]> {
  const slidersQuery = query(collection(firestore, "sliders"), orderBy('order'));
  try {
    const snapshot = await getDocs(slidersQuery);
    return snapshot.docs.map(doc => mapDocToData<Slider>(doc as any));
  } catch (e) {
    console.error("[client-data.ts] Firestore error getting sliders:", e);
    return [];
  }
}

export async function getTestimonialsClient(includeAll: boolean = false): Promise<Testimonial[]> {
    let testimonialsQuery = query(collection(firestore, 'testimonials'));
    if (!includeAll) {
        testimonialsQuery = query(testimonialsQuery, where('isVisible', '==', true));
    }
    try {
        const snapshot = await getDocs(testimonialsQuery);
        return snapshot.docs.map(doc => mapDocToData<Testimonial>(doc as any));
    } catch (e) {
        console.error("[client-data.ts] Firestore error getting testimonials:", e);
        return [];
    }
}


export async function getTourBySlugClient(slug: string): Promise<Tour | null> {
    if (!slug) return null;
    const toursCollection = collection(firestore, 'tours');
    const q = query(toursCollection, where('slug', '==', slug), limit(1));
    try {
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
            console.warn(`[client-data.ts] Tour with slug "${slug}" not found.`);
            return null;
        }
        return mapDocToData<Tour>(snapshot.docs[0] as any);
    } catch (e) {
        console.error(`[client-data.ts] Firestore error getting tour by slug:`, e);
        return null;
    }
}

export async function getSiteSettingsClient(): Promise<SiteSettings | null> {
    const settingsDocRef = doc(firestore, "settings/site");
    const docSnap = await getDoc(settingsDocRef);
    if (docSnap.exists()) {
        return docSnap.data() as SiteSettings;
    } else {
        console.warn("Site settings document not found at /settings/site");
        return null;
    }
}

export async function getLocalizationConfigClient(): Promise<LocalizationConfig | null> {
    const configDocRef = doc(firestore, "localization/site");
    try {
        const docSnap = await getDoc(configDocRef);
        if (docSnap.exists()) {
            return docSnap.data() as LocalizationConfig;
        }
        return { languages: [], currencies: [] };
    } catch (e) {
        console.error("Error fetching localization config:", e);
        return { languages: [], currencies: [] };
    }
}


export async function getHomePageDataClient() {
    try {
        const [sliders, tours, posts, settings] = await Promise.all([
            getSlidersClient(),
            getToursClient(),
            getPostsClient(false, 3),
            getSiteSettingsClient()
        ]);
        return { sliders, tours, posts, settings };
    } catch (error) {
        console.error("Error fetching home page data on client:", error);
        return { sliders: [], tours: [], posts: [], settings: null };
    }
}


export async function getCategoriesClient(): Promise<Category[]> {
  const categoriesCollection = collection(firestore, "categories");
  try {
    const snapshot = await getDocs(categoriesCollection);
    return snapshot.docs.map((doc) => mapDocToData<Category>(doc as any));
  } catch (e) {
    console.error("Error getting categories:", e)
    return [];
  }
}


export async function getUsersClient(): Promise<UserProfile[]> {
    const usersCollection = collection(firestore, "users");
    try {
        const snapshot = await getDocs(usersCollection);
        return snapshot.docs.map(doc => mapDocToData<UserProfile>(doc as any));
    } catch (e) {
        console.error("Error getting users:", e);
        return [];
    }
}

export async function getSubscribersClient(): Promise<Subscriber[]> {
    const subscribersCollection = collection(firestore, "subscribers");
    const q = query(subscribersCollection, orderBy("subscribedAt", "desc"));
    try {
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => mapDocToData<Subscriber>(doc as any));
    } catch (e) {
        console.error("Error getting subscribers:", e);
        return [];
    }
}

export async function getOrdersClient(): Promise<Order[]> {
    const ordersCollection = collection(firestore, "orders");
    const q = query(ordersCollection, orderBy("createdAt", "desc"));
    try {
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => mapDocToData<Order>(doc as any));
    } catch (e) {
        console.error("Error getting orders:", e);
        return [];
    }
}

export async function getCategoriesPageDataClient() {
    try {
        const [allCategories, localizationConfig] = await Promise.all([
            getCategoriesClient(),
            getLocalizationConfigClient()
        ]);
        const languages: Language[] = (localizationConfig?.languages || []).map((langString: any) => {
            if (typeof langString === 'string') {
              const [code, name] = langString.split(',');
              return { code, name };
            }
            return langString; // Already in {code, name} format
        }).filter((lang: Language) => lang && lang.code && lang.name);
        
        return { allCategories, localizationConfig: { ...localizationConfig, languages } as unknown as LocalizationConfig };
    } catch (error) {
        console.error("Error fetching categories page data:", error);
        return { allCategories: [], localizationConfig: null };
    }
}

export async function getPostsPageDataClient() {
    try {
        const [allPosts, localizationConfig] = await Promise.all([
            getPostsClient(true),
            getLocalizationConfigClient()
        ]);
        return { allPosts, localizationConfig };
    } catch (error) {
        console.error("Error fetching posts page data:", error);
        return { allPosts: [], localizationConfig: null };
    }
}

export async function getSlidersPageDataClient() {
    try {
        const [allSliders, localizationConfig] = await Promise.all([
            getSlidersClient(),
            getLocalizationConfigClient()
        ]);
        const languages: Language[] = (localizationConfig?.languages || []).map((langString: any) => {
            if (typeof langString === 'string') {
              const [code, name] = langString.split(',');
              return { code, name };
            }
            return langString; // Already in {code, name} format
        }).filter((lang: Language) => lang && lang.code && lang.name);

        return { allSliders, localizationConfig: { ...localizationConfig, languages } as unknown as LocalizationConfig };
    } catch (error) {
        console.error("Error fetching sliders page data:", error);
        return { allSliders: [], localizationConfig: null };
    }
}

export async function getTestimonialsPageDataClient() {
    try {
        const [allTestimonials, localizationConfig] = await Promise.all([
            getTestimonialsClient(true),
            getLocalizationConfigClient()
        ]);
        const languages: Language[] = (localizationConfig?.languages || []).map((langString: any) => {
             if (typeof langString === 'string') {
              const [code, name] = langString.split(',');
              return { code, name };
            }
            return langString; // Already in {code, name} format
        }).filter((lang: Language) => lang && lang.code && lang.name);

        return { allTestimonials, localizationConfig: { ...localizationConfig, languages } as unknown as LocalizationConfig };
    } catch (error) {
        console.error("Error fetching testimonials page data:", error);
        return { allTestimonials: [], localizationConfig: null };
    }
}

export async function getSettingsPageDataClient() {
    try {
        const [settings, localizationConfig] = await Promise.all([
            getSiteSettingsClient(),
            getLocalizationConfigClient(),
        ]);
         const languages: Language[] = (localizationConfig?.languages || []).map((langString: any) => {
             if (typeof langString === 'string') {
              const [code, name] = langString.split(',');
              return { code, name };
            }
            return langString; // Already in {code, name} format
        }).filter((lang: Language) => lang && lang.code && lang.name);

        return { settings, localizationConfig: { ...localizationConfig, languages } as unknown as LocalizationConfig };
    } catch (error) {
        console.error("Error fetching settings page data:", error);
        return { settings: null, localizationConfig: null };
    }
}

export async function getLocalizationsClient(): Promise<LocalizationString[]> {
    const contentCollection = collection(firestore, "content");
    try {
        const snapshot = await getDocs(contentCollection);
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                key: doc.id,
                value: data.value,
            } as LocalizationString;
        });
    } catch (e) {
        console.error("Error getting content localizations:", e);
        return [];
    }
}


export async function getLocalizationPageDataClient() {
    try {
        const [localizations, localizationConfig] = await Promise.all([
            getLocalizationsClient(),
            getLocalizationConfigClient()
        ]);
        return { localizations, localizationConfig };
    } catch (error) {
        console.error("Error fetching localization page data:", error);
        return { localizations: [], localizationConfig: null };
    }
}

    
