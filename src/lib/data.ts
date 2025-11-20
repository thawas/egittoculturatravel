
'use server';

import { initializeFirebase } from "@/firebase";
import { getFirestore, collection, getDocs, doc, getDoc, query, where, FirestoreError, DocumentData, addDoc, updateDoc, deleteDoc, setDoc, Timestamp, orderBy } from "firebase/firestore";
import { Tour, Testimonial, Slider, Category, Post, LocalizationString, SiteSettings, Subscriber, Order, LocalizationConfig, ItineraryItem } from "./definitions";
import { errorEmitter, FirestorePermissionError } from "./errors";

const { firestore } = initializeFirebase();

function mapTourData(docData: DocumentData): Omit<Tour, 'id'> {
    const data: { [key: string]: any } = { ...docData };

    if (typeof data.itinerary === 'string' && data.itinerary.trim().startsWith('[')) {
        try {
            data.itinerary = JSON.parse(data.itinerary);
        } catch (e) {
            console.error("Failed to parse itinerary JSON:", e);
            data.itinerary = [];
        }
    } else if (!Array.isArray(data.itinerary)) {
        data.itinerary = [];
    }

    // This ensures we don't have both imageUrl and featuredImage
    if (data.featuredImage && !data.imageUrl) {
        data.imageUrl = data.featuredImage;
    }
    delete data.featuredImage;

    return data as Omit<Tour, 'id'>;
}


export async function getTours(): Promise<Tour[]> {
  const toursCollection = collection(firestore, "tours");
  try {
    const snapshot = await getDocs(toursCollection);
    
    if (snapshot.empty) {
      return [];
    }
    
    return snapshot.docs
      .map((doc) => ({ id: doc.id, ...mapTourData(doc.data()) } as Tour))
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
            return { id: doc.id, ...mapTourData(doc.data()) } as Tour;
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
    
    if (dataToSave.price) {
        const cleanedPrice: { [key: string]: number | null } = {};
        for (const [key, value] of Object.entries(dataToSave.price)) {
            if (value !== null && value !== undefined && value !== '') {
                cleanedPrice[key] = Number(value);
            } else {
                 cleanedPrice[key] = null;
            }
        }
        dataToSave.price = cleanedPrice;
    } else {
        dataToSave.price = {};
    }
    
    if (Array.isArray(dataToSave.itinerary)) {
        dataToSave.itinerary = dataToSave.itinerary.map((item: any) => ({ ...item }));
    } else {
        dataToSave.itinerary = [];
    }

    if (id) {
        const tourDocRef = doc(firestore, "tours", id);
        await setDoc(tourDocRef, dataToSave, { merge: true });
    } else {
        dataToSave.createdAt = new Date();
        await addDoc(collection(firestore, "tours"), dataToSave);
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
        return snapshot.docs.map(doc => {
            const data = doc.data();
            const post: Post = {
                id: doc.id,
                ...data,
            } as Post;

            if (data.createdAt && data.createdAt instanceof Timestamp) {
                post.createdAt = data.createdAt.toDate().toISOString();
            }
             if (data.publishedAt && data.publishedAt instanceof Timestamp) {
                post.publishedAt = data.publishedAt.toDate().toISOString();
            }
            
            return post;
        });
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
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Category));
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
        return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Slider));
    } catch (e) {
        console.error("Error getting sliders:", e);
        try {
            const fallbackSnapshot = await getDocs(slidersCollection);
            return fallbackSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Slider));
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
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Testimonial));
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

// Localization Strings (Dictionary)
export async function getLocalizationStrings(): Promise<LocalizationString[]> {
    const localizationsCollection = collection(firestore, "localization");
    try {
        const snapshot = await getDocs(localizationsCollection);
        return snapshot.docs.filter(doc => doc.id !== 'config').map((doc) => ({ id: doc.id, ...doc.data() } as LocalizationString));
    } catch (e) {
        console.error("Error getting localizations:", e);
        return [];
    }
}

export async function saveLocalizationString(localization: Partial<LocalizationString>, id?: string) {
    const docId = id || localization.key;
    if (!docId) throw new Error("Localization key is required to save.");
    if (docId === 'config') throw new Error("Cannot save localization string with reserved key 'config'.");
    const locDocRef = doc(firestore, "localization", docId);
    await setDoc(locDocRef, localization, { merge: true });
}

export async function deleteLocalizationString(id: string) {
    const locDocRef = doc(firestore, "localization", id);
    await deleteDoc(locDocRef);
}

// Localization Config (Languages & Currencies)
export async function getLocalizationConfig(): Promise<LocalizationConfig | null> {
    const configDocRef = doc(firestore, "localization", "config");
    try {
        const docSnap = await getDoc(configDocRef);
        if (docSnap.exists()) {
            return docSnap.data() as LocalizationConfig;
        } else {
            console.warn("Localization config document not found at /localization/config");
            return null;
        }
    } catch (e) {
        console.error("Error getting localization config:", e);
        return null;
    }
}

export async function saveLocalizationConfig(config: LocalizationConfig) {
    const configDocRef = doc(firestore, "localization", "config");
    await setDoc(configDocRef, config, { merge: true });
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
        return snapshot.docs.map(doc => {
            const data = doc.data();
            const subscribedAt = data.subscribedAt;
            return {
                id: doc.id,
                email: data.email,
                subscribedAt: subscribedAt instanceof Timestamp 
                    ? subscribedAt.toDate().toISOString() 
                    : String(subscribedAt || new Date().toISOString()),
            };
        });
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
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: (data.createdAt as Timestamp).toDate().toISOString(),
            } as Order
        });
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
