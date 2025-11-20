

'use server';

import { initializeFirebase } from "@/firebase";
import { getFirestore, collection, getDocs, doc, getDoc, query, where, FirestoreError, DocumentData, addDoc, updateDoc, deleteDoc, setDoc, Timestamp, orderBy } from "firebase/firestore";
import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency } from "./definitions";
import { errorEmitter, FirestorePermissionError } from "./errors";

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

function mapTourData(doc: DocumentData): Tour {
    const data = doc.data();
    const id = doc.id;
    const tourData: { [key: string]: any } = { id };

    for (const key in data) {
        if (data[key] instanceof Timestamp) {
            tourData[key] = data[key].toDate().toISOString();
        } else {
            tourData[key] = data[key];
        }
    }

    if (typeof tourData.itinerary === 'string' && tourData.itinerary.trim().startsWith('[')) {
        try {
            tourData.itinerary = JSON.parse(tourData.itinerary);
        } catch (e) {
            console.error("Failed to parse itinerary JSON for tour " + id, e);
            tourData.itinerary = [];
        }
    } else if (!Array.isArray(tourData.itinerary)) {
        tourData.itinerary = [];
    }
    
    return tourData as Tour;
}


export async function getTours(): Promise<Tour[]> {
  const toursCollection = collection(firestore, "tours");
  try {
    const snapshot = await getDocs(toursCollection);
    
    if (snapshot.empty) {
      return [];
    }
    
    return snapshot.docs
      .map(mapTourData)
      .filter(tour => tour.title && tour.slug);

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
            return mapTourData(doc);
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

export async function saveTour(tour: Partial<Tour>, id?: string) {
    const dataToSave: any = { ...tour };
    
    if (Array.isArray(dataToSave.itinerary)) {
        dataToSave.itinerary = dataToSave.itinerary.map((item: any) => ({ ...item }));
    } else {
        dataToSave.itinerary = [];
    }
    
    if (Array.isArray(dataToSave.gallery)) {
        dataToSave.gallery = dataToSave.gallery.map((item: any) => ({ ...item }));
    }

    try {
        if (id) {
            const tourDocRef = doc(firestore, "tours", id);
            await setDoc(tourDocRef, dataToSave, { merge: true });
        } else {
            dataToSave.createdAt = new Date();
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
        const snapshot = await getDocs(postsCollection);
        return snapshot.docs.map(doc => mapDocToData<Post>(doc));
    } catch (e) {
        console.error("Error getting posts:", e);
        return [];
    }
}

export async function savePost(post: Partial<Post>, id?: string) {
    const dataToSave: any = { ...post };

    if (!id) { // Creating a new post
        dataToSave.createdAt = new Date();
    }

    if (dataToSave.isPublished && !dataToSave.publishedAt) {
        dataToSave.publishedAt = new Date();
    }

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

// Languages
export async function getLanguages(): Promise<Language[]> {
    const languagesCollection = collection(firestore, "languages");
    try {
        const snapshot = await getDocs(languagesCollection);
        return snapshot.docs.map((doc) => mapDocToData<Language>(doc));
    } catch (e) {
        console.error("Error getting languages:", e);
        return [];
    }
}

export async function saveLanguage(language: Partial<Language>, id?: string) {
    if (id) {
        await setDoc(doc(firestore, "languages", id), language, { merge: true });
    } else {
        await addDoc(collection(firestore, "languages"), language);
    }
}

export async function deleteLanguage(id: string) {
    await deleteDoc(doc(firestore, "languages", id));
}

// Currencies
export async function getCurrencies(): Promise<Currency[]> {
    const currenciesCollection = collection(firestore, "currencies");
    try {
        const snapshot = await getDocs(currenciesCollection);
        return snapshot.docs.map((doc) => mapDocToData<Currency>(doc));
    } catch (e) {
        console.error("Error getting currencies:", e);
        return [];
    }
}

export async function saveCurrency(currency: Partial<Currency>, id?: string) {
    if (id) {
        await setDoc(doc(firestore, "currencies", id), currency, { merge: true });
    } else {
        await addDoc(collection(firestore, "currencies"), currency);
    }
}

export async function deleteCurrency(id: string) {
    await deleteDoc(doc(firestore, "currencies", id));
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
