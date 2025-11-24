'use client';
import { firestore } from '@/firebase/client';
import { collection, getDocs, doc, getDoc, query, where, limit, orderBy } from 'firebase/firestore';
import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency, LocalizationConfig, LocalizationString, UserProfile } from "./definitions";

function mapDocToData<T>(doc: any): T {
  const data = doc.data();
  const id = doc.id;
  return { ...data, id } as T;
}

export async function getToursClient(): Promise<Tour[]> {
  const toursCollection = collection(firestore, "tours");
  try {
    const snapshot = await getDocs(toursCollection);
    if (snapshot.empty) {
      return [];
    }
    return snapshot.docs.map(mapDocToData<Tour>);
  } catch (e) {
    console.error("[client-data.ts] Firestore error getting tours:", e);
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
        return mapDocToData<Tour>(snapshot.docs[0]);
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
        const slidersQuery = query(collection(firestore, 'sliders'), orderBy('order'));
        const toursQuery = collection(firestore, 'tours');
        const postsQuery = query(collection(firestore, 'posts'), where('isPublished', '==', true), orderBy('createdAt', 'desc'), limit(3));
        const settingsDoc = doc(firestore, "settings/site");

        const [sliderSnap, tourSnap, postSnap, settingsSnap] = await Promise.all([
            getDocs(slidersQuery),
            getDocs(toursQuery),
            getDocs(postsQuery),
            getDoc(settingsDoc)
        ]);

        const sliders = sliderSnap.docs.map(mapDocToData<Slider>);
        const tours = tourSnap.docs.map(mapDocToData<Tour>);
        const posts = postSnap.docs.map(mapDocToData<Post>);
        const settings = settingsSnap.exists() ? settingsSnap.data() as SiteSettings : null;

        return { sliders, tours, posts, settings };
    } catch (error) {
        console.error("Error fetching home page data on client:", error);
        return { sliders: [], tours: [], posts: [], settings: null };
    }
}
