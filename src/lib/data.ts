
import { 
    collection, 
    getDocs, 
    doc, 
    getDoc, 
    query, 
    where, 
    orderBy,
    setDoc,
    addDoc,
    deleteDoc,
    serverTimestamp,
    getCountFromServer,
    Timestamp,
} from "firebase/firestore";
import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency, LocalizationConfig, LocalizationString, UserProfile } from "./definitions";

// Use the SERVER-side Firestore instance for data modifications
import { adminFirestore } from '@/firebase/admin';

function mapDocToData<T>(doc: any): T {
  const data = doc.data();
  const id = doc.id;
  const result: { [key: string]: any } = { id };

  if (!data) return result as T;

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
  const toursCollection = collection(adminFirestore, "tours");
  try {
    const snapshot = await getDocs(toursCollection);
    
    if (snapshot.empty) {
      return [];
    }
    
    return snapshot.docs
      .map(mapDocToData)
      .filter((tour: Tour) => tour.title && tour.slug) as Tour[];

  } catch (e) {
    console.error("Firestore error getting tours:", e);
    return [];
  }
}

export async function getTourBySlug(slug: string): Promise<Tour | null> {
    if (!slug) return null;
    const toursCollection = collection(adminFirestore, "tours");
    
    const q = query(toursCollection, where('slug', '==', slug));
    try {
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
            const doc = snapshot.docs[0];
            return mapDocToData<Tour>(doc);
        }
        return null;
    } catch (e) {
        console.error(`Firestore error getting tour by slug:`, e);
        return null;
    }
}

export async function getTour(id: string): Promise<Tour | null> {
    const tourDocRef = doc(adminFirestore, `tours/${id}`);
    const docSnap = await getDoc(tourDocRef);
    if (docSnap.exists()) {
        return mapDocToData<Tour>(docSnap);
    } else {
        return null;
    }
}

export async function saveTour(tourData: Partial<Tour>, id?: string) {
    const dataToSave: any = { ...tourData };
    
    if (dataToSave.itinerary && typeof dataToSave.itinerary !== 'string') {
        try {
            dataToSave.itinerary = JSON.stringify(dataToSave.itinerary);
        } catch (e) {
            console.error("Could not stringify itinerary:", e);
            dataToSave.itinerary = "[]";
        }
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
            const tourDocRef = doc(adminFirestore, `tours/${id}`);
            await setDoc(tourDocRef, dataToSave, { merge: true });
        } else {
            dataToSave.createdAt = serverTimestamp();
            await addDoc(collection(adminFirestore, "tours"), dataToSave);
        }
    } catch (error) {
        console.error("Failed to save tour:", error);
        throw new Error(`Database operation failed: ${(error as Error).message}`);
    }
}

export async function deleteTour(id: string) {
    const tourDocRef = doc(adminFirestore, `tours/${id}`);
    await deleteDoc(tourDocRef);
}

// Posts
export async function getPosts(): Promise<Post[]> {
    const postsCollection = collection(adminFirestore, "posts");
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
    const postDocRef = doc(adminFirestore, `posts/${id}`);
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
        const postDocRef = doc(adminFirestore, `posts/${id}`);
        await setDoc(postDocRef, dataToSave, { merge: true });
    } else {
        dataToSave.createdAt = serverTimestamp();
        await addDoc(collection(adminFirestore, "posts"), dataToSave);
    }
}

export async function deletePost(id: string) {
    const postDocRef = doc(adminFirestore, `posts/${id}`);
    await deleteDoc(postDocRef);
}

// Categories
export async function getCategories(): Promise<Category[]> {
  const categoriesCollection = collection(adminFirestore, "categories");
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
        const categoryDocRef = doc(adminFirestore, `categories/${id}`);
        await setDoc(categoryDocRef, dataToSave, { merge: true });
    } else {
        await addDoc(collection(adminFirestore, "categories"), dataToSave);
    }
}

export async function deleteCategory(id: string) {
    const categoryDocRef = doc(adminFirestore, `categories/${id}`);
    await deleteDoc(categoryDocRef);
}

// Sliders
export async function getSliders(): Promise<Slider[]> {
    const slidersCollection = collection(adminFirestore, "sliders");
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
        const sliderDocRef = doc(adminFirestore, `sliders/${id}`);
        await setDoc(sliderDocRef, dataToSave, { merge: true });
    } else {
        await addDoc(collection(adminFirestore, "sliders"), dataToSave);
    }
}

export async function deleteSlider(id: string) {
    const sliderDocRef = doc(adminFirestore, `sliders/${id}`);
    await deleteDoc(sliderDocRef);
}

// Testimonials
export async function getTestimonials(): Promise<Testimonial[]> {
  const testimonialsCollection = collection(adminFirestore, "testimonials");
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
        const testimonialDocRef = doc(adminFirestore, `testimonials/${id}`);
        await setDoc(testimonialDocRef, testimonial, { merge: true });
    } else {
        await addDoc(collection(adminFirestore, "testimonials"), testimonial);
    }
}

export async function deleteTestimonial(id: string) {
    const testimonialDocRef = doc(adminFirestore, `testimonials/${id}`);
    await deleteDoc(testimonialDocRef);
}

// Localization
export async function getLocalizationConfig(): Promise<LocalizationConfig | null> {
    const configDocRef = doc(adminFirestore, "localization/site");
    try {
        const docSnap = await getDoc(configDocRef);
        if (docSnap.exists()) {
            const data = docSnap.data() as any;

            // Data migration: Handle old string-based languages
            const languages = (data.languages || []).map((lang: any) => {
                if (typeof lang === 'string') {
                    const [code, name] = lang.split(',');
                    return { code: code || '', name: name || '' };
                }
                return lang;
            });

            return {
                ...data,
                languages: languages,
            } as LocalizationConfig;
        }
        return { languages: [], currencies: [] };
    } catch (e) {
        console.error("Error getting localization config:", e);
        return null;
    }
}


export async function saveLocalizationConfig(config: Partial<LocalizationConfig>) {
    const configDocRef = doc(adminFirestore, "localization/site");
    // Ensure languages are saved as objects
    const dataToSave = {
        ...config,
        languages: config.languages?.map(lang => ({ code: lang.code, name: lang.name })) || [],
    };
    await setDoc(configDocRef, dataToSave, { merge: true });
}

export async function getLocalizations(): Promise<LocalizationString[]> {
    const localizationsCollection = collection(adminFirestore, "localizations");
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
        await setDoc(doc(adminFirestore, `localizations/${id}`), localizationData, { merge: true });
    } else {
        await addDoc(collection(adminFirestore, "localizations"), localizationData);
    }
}

export async function deleteLocalization(id: string) {
    await deleteDoc(doc(adminFirestore, `localizations/${id}`));
}


// Settings
export async function getSiteSettings(): Promise<SiteSettings | null> {
    const settingsDocRef = doc(adminFirestore, "settings/site");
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
    const settingsDocRef = doc(adminFirestore, "settings/site");
    const dataToSave = { ...settings };
    await setDoc(settingsDocRef, dataToSave, { merge: true });
}

// Subscribers
export async function getSubscribers(): Promise<Subscriber[]> {
    const subscribersCollection = collection(adminFirestore, "subscribers");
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
        subscribedAt: serverTimestamp(),
    };
    await addDoc(collection(adminFirestore, "subscribers"), subscriberData);
}

// Orders
export async function getOrders(): Promise<Order[]> {
    const ordersCollection = collection(adminFirestore, "orders");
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
        createdAt: serverTimestamp(),
        status: 'pending',
    };
    await addDoc(collection(adminFirestore, "orders"), dataToSave);
}

// Users
export async function getUserCount(): Promise<number> {
    try {
        const snapshot = await getCountFromServer(collection(adminFirestore, "users"));
        return snapshot.data().count;
    } catch(e) {
        console.error("Error getting user count:", e);
        return 0;
    }
}

export async function saveUser(uid: string, data: Partial<UserProfile>) {
    const userDocRef = doc(adminFirestore, `users/${uid}`);
    await setDoc(userDocRef, data, { merge: true });
}
