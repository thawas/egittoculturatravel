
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

export async function getTourBySlugClient(slug: string): Promise<Tour | null> {
    if (!slug) return null;
    const toursCollection = collection(firestore, "tours");
    const q = query(toursCollection, where('slug', '==', slug), limit(1));
    
    try {
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
            const doc = snapshot.docs[0];
            return mapDocToData<Tour>(doc);
        }
        console.warn(`[client-data.ts] Tour with slug "${slug}" not found.`);
        return null;
    } catch (e) {
        console.error(`[client-data.ts] Firestore error getting tour by slug:`, e);
        return null;
    }
}


export async function getToursClient(count?: number): Promise<Tour[]> {
    const toursCollection = collection(firestore, "tours");
    const q = count ? query(toursCollection, limit(count)) : toursCollection;
    const tourSnapshot = await getDocs(q);
    return tourSnapshot.docs.map(doc => mapDocToData<Tour>(doc));
}

export async function getPostsClient(count?: number): Promise<Post[]> {
    const postsCollection = collection(firestore, 'posts');
    const q = count ? query(postsCollection, where('isPublished', '==', true), orderBy('createdAt', 'desc'), limit(count)) : query(postsCollection, where('isPublished', '==', true), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => mapDocToData<Post>(doc));
}

export async function getSlidersClient(): Promise<Slider[]> {
    const slidersCollection = collection(firestore, 'sliders');
    const q = query(slidersCollection, orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => mapDocToData<Slider>(doc));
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
