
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


export async function getTours(includeAll: boolean = false): Promise<Tour[]> {
    const { adminDb } = await getAdminServices();
    const toursCollection = adminDb.collection("tours");
    let toursQuery = toursCollection as FirebaseFirestore.Query;

    if (!includeAll) {
        toursQuery = toursQuery.where('isPublished', '==', true);
    }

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

export async function getPosts(includeAll: boolean = false): Promise<Post[]> {
    const { adminDb } = await getAdminServices();
    let postsQuery: FirebaseFirestore.Query<FirebaseFirestore.DocumentData> = adminDb.collection("posts");
    
    if (!includeAll) {
        postsQuery = postsQuery.where('isPublished', '==', true);
    }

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

export async function getPostBySlug(slug: string): Promise<Post | null> {
    const { adminDb } = await getAdminServices();
    if (!slug) return null;

    const postsCollection = adminDb.collection('posts');
    const locales = i18n.locales;

    try {
        for (const locale of locales) {
            const q = postsCollection.where(`slug.${locale}`, '==', slug).limit(1);
            const snapshot = await q.get();
            if (!snapshot.empty) {
                return mapAndSerialize<Post>(snapshot.docs[0]);
            }
        }
        
        console.warn(`[data.ts] Post with slug "${slug}" not found in any language.`);
        return null;
    } catch (e) {
        console.error(`[data.ts] Firestore error getting post by slug "${slug}":`, e);
        return null;
    }
}


export async function getTour(id: string): Promise<Tour | null> {
    const { adminDb } = await getAdminServices();
    const tourDocRef = adminDb.doc(`tours/${id}`);
    const docSnap = await tourDocRef.get();
    if (docSnap.exists) {
        return mapAndSerialize<Tour>(docSnap);
    } else {
        return null;
    }
}


export async function deleteTour(id: string) {
    const { adminDb } = await getAdminServices();
    const tourDocRef = adminDb.doc(`tours/${id}`);
    await tourDocRef.delete();
}

export async function getPost(id: string): Promise<Post | null> {
    const { adminDb } = await getAdminServices();
    const postDocRef = adminDb.doc(`posts/${id}`);
    const docSnap = await postDocRef.get();
    if (docSnap.exists) {
        return mapAndSerialize<Post>(docSnap);
    } else {
        return null;
    }
}


export async function deletePost(id: string) {
    const { adminDb } = await getAdminServices();
    const postDocRef = adminDb.doc(`posts/${id}`);
    await postDocRef.delete();
}

export async function deleteCategory(id: string) {
    const { adminDb } = await getAdminServices();
    const categoryDocRef = adminDb.doc(`categories/${id}`);
    await categoryDocRef.delete();
}

export async function deleteSlider(id: string) {
    const { adminDb } = await getAdminServices();
    const sliderDocRef = adminDb.doc(`sliders/${id}`);
    await sliderDocRef.delete();
}

export async function deleteTestimonial(id: string) {
    const { adminDb } = await getAdminServices();
    const testimonialDocRef = adminDb.doc(`testimonials/${id}`);
    await testimonialDocRef.delete();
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

export async function getLocalizations(): Promise<Content[]> {
    const { adminDb } = await getAdminServices();
    const localizationsCollection = adminDb.collection("content");
    try {
        const snapshot = await localizationsCollection.get();
        const results = await Promise.all(snapshot.docs.map(doc => mapAndSerialize<Content>(doc)));
        return results;
    } catch(e) {
         console.error("Error getting localizations:", e);
        return [];
    }
}

export async function deleteLocalization(key: string) {
    const { adminDb } = await getAdminServices();
    await adminDb.doc(`content/${key}`).delete();
}


// Settings
export async function getSiteSettings(): Promise<SiteSettings | null> {
    try {
        const { adminDb } = await getAdminServices();
        const settingsDocRef = adminDb.doc("settings/site");
        const docSnap = await settingsDocRef.get();
        if (docSnap.exists) {
            return mapAndSerialize<SiteSettings>(docSnap);
        } else {
            console.warn("Site settings document not found at /settings/site. This is normal on first run.");
            return null;
        }
    } catch (error) {
        console.error("Could not fetch site settings from Firestore:", error);
        return null;
    }
}

// Subscribers
export async function getSubscribers(): Promise<Subscriber[]> {
    const { adminDb } = await getAdminServices();
    const subscribersCollection = adminDb.collection("subscribers");
    const q = subscribersCollection.orderBy("subscribedAt", "desc");
    try {
        const snapshot = await q.get();
        const results = await Promise.all(snapshot.docs.map(doc => mapAndSerialize<Subscriber>(doc)));
        return results;
    } catch (e) {
        console.error("Error getting subscribers:", e);
        return [];
    }
}

// Orders
export async function getOrders(): Promise<Order[]> {
    const { adminDb } = await getAdminServices();
    const ordersCollection = adminDb.collection("orders");
    const q = ordersCollection.orderBy("createdAt", "desc");
    try {
        const snapshot = await q.get();
        const results = await Promise.all(snapshot.docs.map(doc => mapAndSerialize<Order>(doc)));
        return results;
    } catch (e) {
        console.error("Error getting orders:", e);
        return [];
    }
}

export async function saveOrder(orderData: Partial<Order>) {
    const { adminDb } = await getAdminServices();
    const dataToSave = {
        ...orderData,
        createdAt: FieldValue.serverTimestamp(),
        status: 'pending',
    };
    await adminDb.collection("orders").add(dataToSave);
}

export async function getUserCount(): Promise<number> {
    try {
        const { adminAuth } = await getAdminServices();
        const listUsersResult = await adminAuth.listUsers(1);
        return listUsersResult.users.length;
    } catch(e) {
        console.error("Error getting user count:", e);
        return 0;
    }
}

export async function saveUser(uid: string, data: Partial<UserProfile>) {
    const { adminDb } = await getAdminServices();
    const userDocRef = adminDb.doc(`users/${uid}`);
    await userDocRef.set(data, { merge: true });
}

export async function getUsers(): Promise<UserProfile[]> {
    const { adminDb } = await getAdminServices();
    const usersCollection = adminDb.collection("users");
    try {
        const snapshot = await usersCollection.get();
        const results = await Promise.all(snapshot.docs.map(doc => mapAndSerialize<UserProfile>(doc)));
        return results;
    } catch (e) {
        console.error("Error getting users:", e);
        return [];
    }
}

export async function saveSiteSettings(settings: Partial<SiteSettings>) {
    const { adminDb } = await getAdminServices();
    await adminDb.doc('settings/site').set(settings, { merge: true });
}

export async function getSliders(): Promise<Slider[]> {
  const { adminDb } = await getAdminServices();
  const slidersCollection = adminDb.collection("sliders");
  const q = slidersCollection.orderBy("order", "asc");
  try {
    const snapshot = await q.get();
    return await Promise.all(snapshot.docs.map(doc => mapAndSerialize<Slider>(doc)));
  } catch (e) {
    console.error("[data.ts] Firestore error getting sliders:", e);
    return [];
  }
}

export async function getHomePageData() {
   // This function is now designed to be safe for server-side execution at build time.
   // It returns empty arrays to prevent crashes if called in an unauthenticated environment.
    try {
        const [sliders, tours, posts, settings] = await Promise.all([
            getSliders(),
            getTours(),
            getPosts(false),
            getSiteSettings()
        ]);
        return { sliders, tours, posts, settings };
    } catch (error) {
        console.error("Error fetching home page data on server. This may happen during build time. Returning empty data.", error);
        return { sliders: [], tours: [], posts: [], settings: null };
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
