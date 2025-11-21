
'use server';

import { getFirestore, collection, getDocs, doc, getDoc, query, where, FirestoreError, DocumentData, addDoc, updateDoc, deleteDoc, setDoc, Timestamp, orderBy, getCountFromServer } from "firebase-admin/firestore";
import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency, LocalizationConfig, LocalizationString } from "./definitions";
import { errorEmitter, FirestorePermissionError } from "./errors";
import { firebaseConfig } from '@/firebase/config';
import admin from 'firebase-admin';

// =====================================
// SERVER-SIDE ADMIN INITIALIZATION
// =====================================

function initializeAdminApp() {
    if (admin.apps.length > 0) {
        return admin.app();
    }

    try {
        if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
            const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
            return admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                projectId: firebaseConfig.projectId,
            });
        }
    } catch (e) {
        console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY. Firebase Admin SDK may not work correctly.", e);
    }
    
    // Fallback for environments where the key isn't set but ADC might be available.
    return admin.initializeApp({ projectId: firebaseConfig.projectId });
}

const adminApp = initializeAdminApp();
const firestore = getFirestore(adminApp);

export async function getFirebaseAdmin() {
    if (!adminApp) {
        throw new Error("Firebase Admin SDK is not initialized.");
    }
    return {
        auth: admin.auth(adminApp),
        firestore: firestore,
    };
}


function mapDocToData<T>(doc: DocumentData): T {
  const data = doc.data();
  const id = doc.id;
  const result: { [key: string]: any } = { id };

  for (const key in data) {
    if (data[key] instanceof Timestamp) {
      result[key] = data[key].toDate().toISOString();
    } else {
      result[key] = data[key];
    }
  }
  return result as T;
}


export async function getTours(): Promise<Tour[]> {
  const toursCollection = firestore.collection("tours");
  try {
    const snapshot = await toursCollection.get();
    
    if (snapshot.empty) {
      return [];
    }
    
    return snapshot.docs
      .map(mapDocToData)
      .filter((tour: Tour) => tour.title && tour.slug) as Tour[];

  } catch (e) {
    if (e instanceof FirestoreError && e.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({
            path: 'tours',
            operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
    } else {
        console.error("Firestore error getting tours:", e);
    }
    return [];
  }
}

export async function getTourBySlug(slug: string): Promise<Tour | null> {
    if (!slug) return null;
    const toursCollection = firestore.collection("tours");
    
    const q = toursCollection.where('slug', '==', slug);
    try {
        const snapshot = await q.get();
        if (!snapshot.empty) {
            const doc = snapshot.docs[0];
            return mapDocToData<Tour>(doc);
        }
        return null;
    } catch (e) {
         if (e instanceof FirestoreError && e.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
                path: 'tours',
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
        } else {
            console.error(`Firestore error getting tour by slug:`, e);
        }
        return null;
    }
}

export async function getTour(id: string): Promise<Tour | null> {
    const tourDocRef = firestore.doc(`tours/${id}`);
    const docSnap = await tourDocRef.get();
    if (docSnap.exists) {
        return mapDocToData<Tour>(docSnap);
    } else {
        return null;
    }
}

export async function saveTour(tourData: Partial<Tour>, id?: string) {
    const dataToSave = { ...tourData };

    if (dataToSave.itinerary && typeof dataToSave.itinerary === 'object') {
        dataToSave.itinerary = JSON.stringify(dataToSave.itinerary);
    }

    if (typeof dataToSave.included === 'string') {
        dataToSave.included = dataToSave.included.split('\n').filter(s => s.trim());
    }
    if (typeof dataToSave.notIncluded === 'string') {
        dataToSave.notIncluded = dataToSave.notIncluded.split('\n').filter(s => s.trim());
    }
     if (typeof dataToSave.gallery === 'string') {
        dataToSave.gallery = dataToSave.gallery.split('\n').filter(s => s.trim());
    }

    try {
        if (id) {
            const tourDocRef = firestore.doc(`tours/${id}`);
            await tourDocRef.set(dataToSave, { merge: true });
        } else {
            dataToSave.createdAt = new Date().toISOString();
            await firestore.collection("tours").add(dataToSave);
        }
    } catch (error) {
        console.error("Failed to save tour:", error);
        throw new Error(`Database operation failed: ${(error as Error).message}`);
    }
}

export async function deleteTour(id: string) {
    const tourDocRef = firestore.doc(`tours/${id}`);
    await tourDocRef.delete();
}

// Posts
export async function getPosts(): Promise<Post[]> {
    const postsCollection = firestore.collection("posts");
    try {
        const q = postsCollection.orderBy("createdAt", "desc");
        const snapshot = await q.get();
        return snapshot.docs.map(doc => mapDocToData<Post>(doc));
    } catch (e) {
        try {
            console.warn("Error getting posts with ordering, trying without:", e);
            const snapshot = await postsCollection.get();
            return snapshot.docs.map(doc => mapDocToData<Post>(doc));
        } catch(fallbackError) {
             console.error("Error getting posts:", fallbackError);
            return [];
        }
    }
}
export async function getPost(id: string): Promise<Post | null> {
    const postDocRef = firestore.doc(`posts/${id}`);
    const docSnap = await postDocRef.get();
    if (docSnap.exists) {
        return mapDocToData<Post>(docSnap);
    } else {
        return null;
    }
}

export async function savePost(post: Partial<Post>, id?: string) {
    const dataToSave: any = { ...post };

    if (id) {
        const postDocRef = firestore.doc(`posts/${id}`);
        await postDocRef.set(dataToSave, { merge: true });
    } else {
        await firestore.collection("posts").add(dataToSave);
    }
}

export async function deletePost(id: string) {
    const postDocRef = firestore.doc(`posts/${id}`);
    await postDocRef.delete();
}

// Categories
export async function getCategories(): Promise<Category[]> {
  const categoriesCollection = firestore.collection("categories");
  try {
    const snapshot = await categoriesCollection.get();
    return snapshot.docs.map((doc) => mapDocToData<Category>(doc));
  } catch (e) {
    console.error("Error getting categories:", e)
    return [];
  }
}

export async function saveCategory(category: Partial<Category>, id?: string) {
    const dataToSave = { ...category };
    if (id) {
        const categoryDocRef = firestore.doc(`categories/${id}`);
        await categoryDocRef.set(dataToSave, { merge: true });
    } else {
        await firestore.collection("categories").add(dataToSave);
    }
}

export async function deleteCategory(id: string) {
    const categoryDocRef = firestore.doc(`categories/${id}`);
    await categoryDocRef.delete();
}

// Sliders
export async function getSliders(): Promise<Slider[]> {
    const slidersCollection = firestore.collection("sliders");
    const q = slidersCollection.orderBy("order", "asc");
    try {
        const snapshot = await q.get();
        return snapshot.docs.map((doc) => mapDocToData<Slider>(doc));
    } catch (e) {
        console.error("Error getting sliders:", e);
        try {
            const fallbackSnapshot = await slidersCollection.get();
            return fallbackSnapshot.docs.map((doc) => mapDocToData<Slider>(doc));
        } catch (fallbackError) {
             console.error("Fallback error getting sliders:", fallbackError);
             return [];
        }
    }
}

export async function saveSlider(slider: Partial<Slider>, id?: string) {
    const dataToSave = {
        ...slider,
        order: Number(slider.order) || 0,
        overlayOpacity: Number(slider.overlayOpacity) || 0,
    }
    if (id) {
        const sliderDocRef = firestore.doc(`sliders/${id}`);
        await sliderDocRef.set(dataToSave, { merge: true });
    } else {
        await firestore.collection("sliders").add(dataToSave);
    }
}

export async function deleteSlider(id: string) {
    const sliderDocRef = firestore.doc(`sliders/${id}`);
    await sliderDocRef.delete();
}

// Testimonials
export async function getTestimonials(): Promise<Testimonial[]> {
  const testimonialsCollection = firestore.collection("testimonials");
  try {
    const snapshot = await testimonialsCollection.get();
    return snapshot.docs.map((doc) => mapDocToData<Testimonial>(doc));
  } catch (e) {
    console.error("Error getting testimonials:", e);
    return [];
  }
}

export async function saveTestimonial(testimonial: Partial<Testimonial>, id?: string) {
    if (id) {
        const testimonialDocRef = firestore.doc(`testimonials/${id}`);
        await testimonialDocRef.set(testimonial, { merge: true });
    } else {
        await firestore.collection("testimonials").add(testimonial);
    }
}

export async function deleteTestimonial(id: string) {
    const testimonialDocRef = firestore.doc(`testimonials/${id}`);
    await testimonialDocRef.delete();
}

// Localization
export async function getLocalizationConfig(): Promise<LocalizationConfig | null> {
    const configDocRef = firestore.doc("localization/site");
    try {
        const docSnap = await configDocRef.get();
        if (docSnap.exists) {
            const data = docSnap.data() as any;
             const parsedLanguages: Language[] = (data.languages || []).map((langObj: any) => {
                // Handle both old string format and new object format
                if (typeof langObj === 'string') {
                    const parts = langObj.split(',').map((p: string) => p.trim());
                    return parts.length === 2 ? { code: parts[0], name: parts[1] } : { code: langObj, name: langObj };
                }
                return langObj;
            }).filter((item: Language | null): item is Language => item !== null && item.code && item.name);

            return {
                ...data,
                languages: parsedLanguages,
            } as LocalizationConfig;
        }
        return null;
    } catch (e) {
        console.error("Error getting localization config:", e);
        return null;
    }
}


export async function saveLocalizationConfig(config: Partial<LocalizationConfig>) {
    const configDocRef = firestore.doc("localization/site");

    const dataToSave = {
        ...config,
    };

    await configDocRef.set(dataToSave, { merge: true });
}

export async function getLocalizations(): Promise<LocalizationString[]> {
    const localizationsCollection = firestore.collection("localizations");
    try {
        const snapshot = await localizationsCollection.get();
        return snapshot.docs.map((doc) => mapDocToData<LocalizationString>(doc));
    } catch(e) {
         console.error("Error getting localizations:", e);
        return [];
    }
}

export async function saveLocalization(localizationData: Partial<LocalizationString>, id?: string) {
    if (id) {
        await firestore.doc(`localizations/${id}`).set(localizationData, { merge: true });
    } else {
        await firestore.collection("localizations").add(localizationData);
    }
}

export async function deleteLocalization(id: string) {
    await firestore.doc(`localizations/${id}`).delete();
}


// Settings
export async function getSiteSettings(): Promise<SiteSettings | null> {
    const settingsDocRef = firestore.doc("settings/site");
    try {
        const docSnap = await settingsDocRef.get();
        if (docSnap.exists) {
            return docSnap.data() as SiteSettings;
        } else {
            console.warn("Site settings document not found at /settings/site");
            return null;
        }
    } catch (e) {
        console.error("Error getting site settings:", e);
        return null;
    }
}

export async function saveSiteSettings(settings: Partial<SiteSettings>) {
    const settingsDocRef = firestore.doc("settings/site");
    const dataToSave = { ...settings };
    await settingsDocRef.set(dataToSave, { merge: true });
}

// Subscribers
export async function getSubscribers(): Promise<Subscriber[]> {
    const subscribersCollection = firestore.collection("subscribers");
    const q = subscribersCollection.orderBy("subscribedAt", "desc");
    try {
        const snapshot = await q.get();
        return snapshot.docs.map(doc => mapDocToData<Subscriber>(doc));
    } catch (e) {
        console.error("Error getting subscribers:", e);
        return [];
    }
}

export async function saveSubscriber(email: string) {
    const subscriberData = {
        email,
        subscribedAt: new Date(),
    };
    await firestore.collection("subscribers").add(subscriberData);
}

// Orders
export async function getOrders(): Promise<Order[]> {
    const ordersCollection = firestore.collection("orders");
    const q = ordersCollection.orderBy("createdAt", "desc");
    try {
        const snapshot = await q.get();
        return snapshot.docs.map(doc => mapDocToData<Order>(doc));
    } catch (e) {
        console.error("Error getting orders:", e);
        return [];
    }
}

export async function saveOrder(orderData: Partial<Order>) {
    const dataToSave = {
        ...orderData,
        createdAt: new Date(),
        status: 'pending',
    };
    await firestore.collection("orders").add(dataToSave);
}

// Users
export async function getUserCount(): Promise<number> {
    const usersCollection = firestore.collection("users");
    const snapshot = await usersCollection.count().get();
    return snapshot.data().count;
}

export async function saveUser(uid: string, data: any) {
    const userDocRef = firestore.doc(`users/${uid}`);
    await userDocRef.set(data, { merge: true });
}
