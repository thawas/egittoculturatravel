
'use server';

import { initializeFirebase } from "@/firebase";
import { getFirestore, collection, getDocs, doc, getDoc, query, where, FirestoreError, DocumentData, addDoc, updateDoc, deleteDoc, setDoc, Timestamp, orderBy, getCountFromServer } from "firebase/firestore";
import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency, LocalizationConfig, LocalizationString } from "./definitions";
import { errorEmitter, FirestorePermissionError } from "./errors";
import { firebaseConfig } from '@/firebase/config';

// Admin SDK - Lazy loaded
let admin: typeof import('firebase-admin') | null = null;

async function loadAdminSDK() {
    if (!admin) {
        admin = await import('firebase-admin');
    }
    return admin;
}


// =====================================
// SERVER-SIDE ADMIN INITIALIZATION
// =====================================
let adminApp: import('firebase-admin').app.App;

async function initializeFirebaseAdmin() {
  const adminSDK = await loadAdminSDK();
  if (!adminSDK.apps.length) {
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        try {
            const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
            adminApp = adminSDK.initializeApp({
                credential: adminSDK.credential.cert(serviceAccount),
                projectId: firebaseConfig.projectId,
            });
        } catch (e) {
            console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY. Initializing with default project ID.", e);
            adminApp = adminSDK.initializeApp({ projectId: firebaseConfig.projectId });
        }
    } else {
      adminApp = adminSDK.initializeApp({ projectId: firebaseConfig.projectId });
    }
  } else {
    adminApp = adminSDK.app();
  }
  return adminApp;
}

export async function getFirebaseAdmin() {
    const app = await initializeFirebaseAdmin();
    return {
        auth: app.auth(),
        firestore: app.firestore(),
    };
}


const { firestore } = initializeFirebase();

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
  const toursCollection = collection(firestore, "tours");
  try {
    const snapshot = await getDocs(toursCollection);
    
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
    const toursCollection = collection(firestore, "tours");
    
    const q = query(toursCollection, where('slug', '==', slug));
    try {
        const snapshot = await getDocs(q);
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
    const tourDocRef = doc(firestore, "tours", id);
    const docSnap = await getDoc(tourDocRef);
    if (docSnap.exists()) {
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
            const tourDocRef = doc(firestore, "tours", id);
            await setDoc(tourDocRef, dataToSave, { merge: true });
        } else {
            dataToSave.createdAt = new Date().toISOString();
            await addDoc(collection(firestore, "tours"), dataToSave);
        }
    } catch (error) {
        console.error("Failed to save tour:", error);
        throw new Error(`Database operation failed: ${(error as Error).message}`);
    }
}

export async function deleteTour(id: string) {
    const tourDocRef = doc(firestore, "tours", id);
    await deleteDoc(tourDocRef);
}

// Posts
export async function getPosts(): Promise<Post[]> {
    const postsCollection = collection(firestore, "posts");
    try {
        const q = query(postsCollection, orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => mapDocToData<Post>(doc));
    } catch (e) {
        try {
            console.warn("Error getting posts with ordering, trying without:", e);
            const snapshot = await getDocs(postsCollection);
            return snapshot.docs.map(doc => mapDocToData<Post>(doc));
        } catch(fallbackError) {
             console.error("Error getting posts:", fallbackError);
            return [];
        }
    }
}
export async function getPost(id: string): Promise<Post | null> {
    const postDocRef = doc(firestore, "posts", id);
    const docSnap = await getDoc(postDocRef);
    if (docSnap.exists()) {
        return mapDocToData<Post>(docSnap);
    } else {
        return null;
    }
}

export async function savePost(post: Partial<Post>, id?: string) {
    const dataToSave: any = { ...post };

    if (id) {
        const postDocRef = doc(firestore, "posts", id);
        await setDoc(postDocRef, dataToSave, { merge: true });
    } else {
        await addDoc(collection(firestore, "posts"), dataToSave);
    }
}

export async function deletePost(id: string) {
    const postDocRef = doc(firestore, "posts", id);
    await deleteDoc(postDocRef);
}

// Categories
export async function getCategories(): Promise<Category[]> {
  const categoriesCollection = collection(firestore, "categories");
  try {
    const snapshot = await getDocs(categoriesCollection);
    return snapshot.docs.map((doc) => mapDocToData<Category>(doc));
  } catch (e) {
    console.error("Error getting categories:", e)
    return [];
  }
}

export async function saveCategory(category: Partial<Category>, id?: string) {
    const dataToSave = { ...category };
    if (id) {
        const categoryDocRef = doc(firestore, "categories", id);
        await setDoc(categoryDocRef, dataToSave, { merge: true });
    } else {
        await addDoc(collection(firestore, "categories"), dataToSave);
    }
}

export async function deleteCategory(id: string) {
    const categoryDocRef = doc(firestore, "categories", id);
    await deleteDoc(categoryDocRef);
}

// Sliders
export async function getSliders(): Promise<Slider[]> {
    const slidersCollection = collection(firestore, "sliders");
    const q = query(slidersCollection, orderBy("order", "asc"));
    try {
        const snapshot = await getDocs(q);
        return snapshot.docs.map((doc) => mapDocToData<Slider>(doc));
    } catch (e) {
        console.error("Error getting sliders:", e);
        try {
            const fallbackSnapshot = await getDocs(slidersCollection);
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
        const sliderDocRef = doc(firestore, "sliders", id);
        await setDoc(sliderDocRef, dataToSave, { merge: true });
    } else {
        await addDoc(collection(firestore, "sliders"), dataToSave);
    }
}

export async function deleteSlider(id: string) {
    const sliderDocRef = doc(firestore, "sliders", id);
    await deleteDoc(sliderDocRef);
}

// Testimonials
export async function getTestimonials(): Promise<Testimonial[]> {
  const testimonialsCollection = collection(firestore, "testimonials");
  try {
    const snapshot = await getDocs(testimonialsCollection);
    return snapshot.docs.map((doc) => mapDocToData<Testimonial>(doc));
  } catch (e) {
    console.error("Error getting testimonials:", e);
    return [];
  }
}

export async function saveTestimonial(testimonial: Partial<Testimonial>, id?: string) {
    if (id) {
        const testimonialDocRef = doc(firestore, "testimonials", id);
        await setDoc(testimonialDocRef, testimonial, { merge: true });
    } else {
        await addDoc(collection(firestore, "testimonials"), testimonial);
    }
}

export async function deleteTestimonial(id: string) {
    const testimonialDocRef = doc(firestore, "testimonials", id);
    await deleteDoc(testimonialDocRef);
}

// Localization
export async function getLocalizationConfig(): Promise<LocalizationConfig | null> {
    const configDocRef = doc(firestore, "localization", "site");
    try {
        const docSnap = await getDoc(configDocRef);
        if (docSnap.exists()) {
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
    const configDocRef = doc(firestore, "localization", "site");

    const dataToSave = {
        ...config,
    };

    await setDoc(configDocRef, dataToSave, { merge: true });
}

export async function getLocalizations(): Promise<LocalizationString[]> {
    const localizationsCollection = collection(firestore, "localizations");
    try {
        const snapshot = await getDocs(localizationsCollection);
        return snapshot.docs.map((doc) => mapDocToData<LocalizationString>(doc));
    } catch(e) {
         console.error("Error getting localizations:", e);
        return [];
    }
}

export async function saveLocalization(localizationData: Partial<LocalizationString>, id?: string) {
    if (id) {
        await setDoc(doc(firestore, "localizations", id), localizationData, { merge: true });
    } else {
        await addDoc(collection(firestore, "localizations"), localizationData);
    }
}

export async function deleteLocalization(id: string) {
    await deleteDoc(doc(firestore, "localizations", id));
}


// Settings
export async function getSiteSettings(): Promise<SiteSettings | null> {
    const settingsDocRef = doc(firestore, "settings", "site");
    try {
        const docSnap = await getDoc(settingsDocRef);
        if (docSnap.exists()) {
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
    const settingsDocRef = doc(firestore, "settings", "site");
    const dataToSave = { ...settings };
    await setDoc(settingsDocRef, dataToSave, { merge: true });
}

// Subscribers
export async function getSubscribers(): Promise<Subscriber[]> {
    const subscribersCollection = collection(firestore, "subscribers");
    const q = query(subscribersCollection, orderBy("subscribedAt", "desc"));
    try {
        const snapshot = await getDocs(q);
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
    await addDoc(collection(firestore, "subscribers"), subscriberData);
}

// Orders
export async function getOrders(): Promise<Order[]> {
    const ordersCollection = collection(firestore, "orders");
    const q = query(ordersCollection, orderBy("createdAt", "desc"));
    try {
        const snapshot = await getDocs(q);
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
    await addDoc(collection(firestore, "orders"), dataToSave);
}

// Users
export async function getUserCount(): Promise<number> {
    const usersCollection = collection(firestore, "users");
    const snapshot = await getCountFromServer(usersCollection);
    return snapshot.data().count;
}

export async function saveUser(uid: string, data: any) {
    const userDocRef = doc(firestore, "users", uid);
    await setDoc(userDocRef, data, { merge: true });
}
