
'use client';
import { firestore } from '@/firebase/client';
import { collection, getDocs, doc, getDoc, query, where, limit, orderBy, Timestamp } from 'firebase/firestore';
import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency, LocalizationConfig, LocalizationString, UserProfile } from "./definitions";

// Moved from data.ts to be client-safe
export function mapDocToData<T>(doc: { id: string, data: () => any }): T {
  const data = doc.data();
  const id = doc.id;
  const result: { [key: string]: any } = { id };

  if (!data) return result as T;

  for (const key in data) {
    const value = data[key];
    if (value instanceof Timestamp) {
      result[key] = value.toDate().toISOString();
    } else {
      result[key] = value;
    }
  }
  return result as T;
}


export async function getToursClient(): Promise<Tour[]> {
  const toursCollection = collection(firestore, "tours");
  try {
    const snapshot = await getDocs(toursCollection);
    if (snapshot.empty) {
      return [];
    }
    return snapshot.docs.map(doc => mapDocToData(doc as any) as Tour);
  } catch (e) {
    console.error("[client-data.ts] Firestore error getting tours:", e);
    return [];
  }
}

export async function getPostsClient(limitNum?: number): Promise<Post[]> {
  let postsQuery = query(collection(firestore, "posts"), where('isPublished', '==', true), orderBy("createdAt", "desc"));
  if (limitNum) {
    postsQuery = query(postsQuery, limit(limitNum));
  }
  try {
    const snapshot = await getDocs(postsQuery);
    return snapshot.docs.map(doc => mapDocToData(doc as any) as Post);
  } catch (e) {
    console.error("[client-data.ts] Firestore error getting posts:", e);
    return [];
  }
}

export async function getSlidersClient(): Promise<Slider[]> {
  const slidersQuery = query(collection(firestore, "sliders"), orderBy('order'));
  try {
    const snapshot = await getDocs(slidersQuery);
    return snapshot.docs.map(doc => mapDocToData(doc as any) as Slider);
  } catch (e) {
    console.error("[client-data.ts] Firestore error getting sliders:", e);
    return [];
  }
}

export async function getTestimonialsClient(): Promise<Testimonial[]> {
    const testimonialsQuery = query(collection(firestore, 'testimonials'), where('isVisible', '==', true));
    try {
        const snapshot = await getDocs(testimonialsQuery);
        return snapshot.docs.map(doc => mapDocToData(doc as any) as Testimonial);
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
        return mapDocToData(snapshot.docs[0] as any) as Tour;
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

export async function getHomePageDataClient() {
    try {
        const [sliders, tours, posts, settings] = await Promise.all([
            getSlidersClient(),
            getToursClient(),
            getPostsClient(3),
            getSiteSettingsClient()
        ]);
        return { sliders, tours, posts, settings };
    } catch (error) {
        console.error("Error fetching home page data on client:", error);
        return { sliders: [], tours: [], posts: [], settings: null };
    }
}
