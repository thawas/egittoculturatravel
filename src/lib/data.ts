
'use server';

// =================================================================
// DEPRECATION WARNING
// =================================================================
// The server-side Admin SDK functions in this file are unreliable in this environment due to authentication complexities.
// All new data fetching and mutation logic should be implemented in `src/lib/client-data.ts`
// and executed on the client-side.
// This file is being kept temporarily to avoid breaking existing imports, but it should not be used for new development.
// =================================================================

import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency, LocalizationConfig, LocalizationString, UserProfile, Content } from "./definitions";
import { getAdminServices } from '@/firebase/admin';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { Locale, i18n } from "@/i18n-config";

// A helper function to safely convert Firestore Timestamps to ISO strings
function serializeTimestamps(data: any): any {
    if (data === null || typeof data !== 'object') {
        return data;
    }

    if (data instanceof Timestamp) {
        return data.toDate().toISOString();
    }
    
    if (Array.isArray(data)) {
        return data.map(serializeTimestamps);
    }
    
    const serializedData: { [key: string]: any } = {};
    for (const key in data) {
        if (Object.prototype.hasOwnProperty.call(data, key)) {
             if (key === 'createdAt' || key === 'publishedAt' || key === 'subscribedAt' || key === 'travelDate') {
                if (data[key] instanceof Timestamp) {
                    serializedData[key] = data[key].toDate().toISOString();
                } else {
                    // Keep non-Timestamp values as they are (e.g., if already a string)
                    serializedData[key] = data[key];
                }
            } else {
                serializedData[key] = serializeTimestamps(data[key]);
            }
        }
    }
    return serializedData;
}


// Generic function to map a document snapshot to our data types, now with serialization
export async function mapAndSerialize<T>(doc: FirebaseFirestore.DocumentSnapshot): Promise<T> {
    const data = doc.data();
    const serializedData = serializeTimestamps(data);
    return { id: doc.id, ...serializedData } as T;
}

// NEW Server-side saveDocument function
export async function saveDocument<T>(collectionName: string, data: Partial<T>, id?: string): Promise<string> {
    const { adminDb } = await getAdminServices();
    const dataToSave: any = { ...data };

    if (id) {
        const docRef = adminDb.collection(collectionName).doc(id);
        await docRef.set(dataToSave, { merge: true });
        return id;
    } else {
        if (!dataToSave.createdAt) {
           dataToSave.createdAt = FieldValue.serverTimestamp();
        }
        const docRef = await adminDb.collection(collectionName).add(dataToSave);
        return docRef.id;
    }
}

// NEW Server-side getDocument function
export async function getDocument<T>(collectionName: string, id: string): Promise<T | null> {
    try {
        const { adminDb } = await getAdminServices();
        const docRef = adminDb.collection(collectionName).doc(id);
        const docSnap = await docRef.get();
        if (docSnap.exists) {
            return mapAndSerialize<T>(docSnap);
        }
        return null;
    } catch(e) {
        console.error(`Error fetching document from ${collectionName}/${id}:`, e);
        return null;
    }
}


export async function getTours(): Promise<Tour[]> {
    const { adminDb } = await getAdminServices();
    const toursCollection = adminDb.collection("tours");
    let toursQuery = toursCollection.where('isPublished', '==', true);

    try {
        const snapshot = await toursQuery.get();
        if (snapshot.empty) {
            return [];
        }
        const tours = await Promise.all(snapshot.docs.map(doc => mapAndSerialize<Tour>(doc)));
        return tours;
    } catch (e) {
        console.error("[data.ts] Firestore error getting tours:", e);
        return [];
    }
}

export async function getPosts(): Promise<Post[]> {
    const { adminDb } = await getAdminServices();
    let postsQuery: FirebaseFirestore.Query<FirebaseFirestore.DocumentData> = adminDb.collection("posts");
    postsQuery = postsQuery.where('isPublished', '==', true);

    try {
        const snapshot = await postsQuery.get();
        if (snapshot.empty) {
            return [];
        }
        const posts = await Promise.all(snapshot.docs.map(doc => mapAndSerialize<Post>(doc)));
        
        posts.sort((a, b) => {
            const dateA = new Date(a.publishedAt || a.createdAt || 0).getTime();
            const dateB = new Date(b.publishedAt || b.createdAt || 0).getTime();
            return dateB - dateA;
        });

        return posts;
    } catch (e) {
        console.error("[data.ts] Firestore error getting posts:", e);
        return [];
    }
}


export async function getLocalizationConfig(): Promise<LocalizationConfig | null> {
    try {
        const { adminDb } = await getAdminServices();
        const configDocRef = adminDb.doc("localization/site");
        const docSnap = await configDocRef.get();
        if (docSnap.exists) {
            return mapAndSerialize<LocalizationConfig>(docSnap);
        }
        return { languages: [], currencies: [] };
    } catch (e) {
        console.error("Error fetching localization config, returning default. Error:", e);
        return { languages: [], currencies: [] };
    }
}

export async function getCategories(): Promise<Category[]> {
  const { adminDb } = await getAdminServices();
  const categoriesCollection = adminDb.collection("categories");
  try {
    const snapshot = await categoriesCollection.get();
    return await Promise.all(snapshot.docs.map((doc) => mapAndSerialize<Category>(doc)));
  } catch (e) {
    console.error("Error getting categories:", e)
    return [];
  }
}

// The following functions are no longer in use by the client and are deprecated.
// They are kept here to avoid breaking the build if they are still imported somewhere.

export async function getPostBySlug(slug: string): Promise<Post | null> {
    console.warn("`getPostBySlug` is deprecated. Use `getPostBySlugClient` instead.");
    return null;
}

export async function getTour(id: string): Promise<Tour | null> {
     console.warn("`getTour` is deprecated. Use `getDocument` from client-data instead.");
    return null;
}


export async function deleteTour(id: string) {
     console.warn("`deleteTour` is deprecated. Use `deleteDocument` from client-data instead.");
}

export async function getPost(id: string): Promise<Post | null> {
    console.warn("`getPost` is deprecated. Use `getDocument` from client-data instead.");
    return null;
}


export async function deletePost(id: string) {
     console.warn("`deletePost` is deprecated. Use `deleteDocument` from client-data instead.");
}

export async function deleteCategory(id: string) {
     console.warn("`deleteCategory` is deprecated. Use `deleteDocument` from client-data instead.");
}

export async function deleteSlider(id: string) {
     console.warn("`deleteSlider` is deprecated. Use `deleteDocument` from client-data instead.");
}

export async function deleteTestimonial(id: string) {
     console.warn("`deleteTestimonial` is deprecated. Use `deleteDocument` from client-data instead.");
}

export async function getLocalizations(): Promise<Content[]> {
    console.warn("`getLocalizations` is deprecated. Use `getLocalizationsClient` instead.");
    return [];
}

export async function deleteLocalization(key: string) {
    console.warn("`deleteLocalization` is deprecated. Use `deleteContentClient` instead.");
}


export async function getSiteSettings(): Promise<SiteSettings | null> {
    console.warn("`getSiteSettings` is deprecated. Use `getSiteSettingsClient` instead.");
    return null;
}

export async function getSubscribers(): Promise<Subscriber[]> {
    console.warn("`getSubscribers` is deprecated. Use `getSubscribersClient` instead.");
    return [];
}

export async function getOrders(): Promise<Order[]> {
    console.warn("`getOrders` is deprecated. Use `getOrdersClient` instead.");
    return [];
}

export async function saveOrder(orderData: Partial<Order>) {
    console.warn("`saveOrder` is deprecated. Use `saveOrderClient` instead.");
}

export async function getUserCount(): Promise<number> {
    console.warn("`getUserCount` is deprecated.");
    return 0;
}

export async function saveUser(uid: string, data: Partial<UserProfile>) {
     console.warn("`saveUser` is deprecated. Use `saveUserClient` instead.");
}

export async function getUsers(): Promise<UserProfile[]> {
    console.warn("`getUsers` is deprecated. Use `getUsersClient` instead.");
    return [];
}

export async function saveSiteSettings(settings: Partial<SiteSettings>) {
    console.warn("`saveSiteSettings` is deprecated. Use `saveSiteSettingsClient` instead.");
}

export async function getSliders(): Promise<Slider[]> {
    console.warn("`getSliders` is deprecated. Use `getSlidersClient` instead.");
    return [];
}

export async function getHomePageData() {
    console.warn("`getHomePageData` is deprecated. Use `getHomePageDataClient` instead.");
    return { sliders: [], tours: [], posts: [], settings: null };
}
