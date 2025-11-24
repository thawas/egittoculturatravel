
'use client';

import { firestore } from '@/firebase/client';
import { collection, getDocs, doc, getDoc, query, where, orderBy, limit, DocumentSnapshot, Timestamp } from 'firebase/firestore';
import { Tour, Post, Slider, Testimonial, SiteSettings } from './definitions';

// This is a client-safe data mapping utility.
// It can be safely imported into Client Components.
function mapDocToData<T>(doc: DocumentSnapshot): T {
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
    const tourSnapshot = await getDocs(toursCollection);
    return tourSnapshot.docs.map(doc => mapDocToData<Tour>(doc));
}

export async function getHomePageData(): Promise<{ tours: Tour[], posts: Post[], sliders: Slider[] }> {
    const toursQuery = query(collection(firestore, 'tours'), limit(3));
    // Removed orderBy to prevent index error. The query still filters for published posts.
    const postsQuery = query(collection(firestore, 'posts'), where('isPublished', '==', true), limit(3));
    const slidersQuery = query(collection(firestore, 'sliders'), orderBy('order', 'asc'));

    const [tourSnapshot, postSnapshot, sliderSnapshot] = await Promise.all([
      getDocs(toursQuery),
      getDocs(postsQuery),
      getDocs(slidersQuery)
    ]);

    const tours = tourSnapshot.docs.map(doc => mapDocToData<Tour>(doc));
    const posts = postSnapshot.docs.map(doc => mapDocToData<Post>(doc));
    const sliders = sliderSnapshot.docs.map(doc => mapDocToData<Slider>(doc));

    return { tours, posts, sliders };
}

export async function getTestimonialsClient(): Promise<Testimonial[]> {
    const testimonialsQuery = query(collection(firestore, 'testimonials'), where('isVisible', '==', true));
    const snapshot = await getDocs(testimonialsQuery);
    return snapshot.docs.map(doc => mapDocToData<Testimonial>(doc));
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
