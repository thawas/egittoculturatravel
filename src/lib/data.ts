

import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency, LocalizationConfig, LocalizationString, UserProfile } from "./definitions";
import { getAdminFirestore } from '@/firebase/admin';
import { FieldValue, Timestamp, Filter } from 'firebase-admin/firestore';

export function mapDocToData<T>(doc: FirebaseFirestore.DocumentSnapshot): T {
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


export async function getTours(): Promise<Tour[]> {
  console.log('[data.ts getTours] Attempting to fetch tours...');
  const adminFirestore = getAdminFirestore();
  const toursCollection = adminFirestore.collection("tours");
  try {
    const snapshot = await toursCollection.get();
    console.log(`[data.ts getTours] Firestore snapshot received. Found ${snapshot.size} documents.`);
    
    if (snapshot.empty) {
      console.log('[data.ts getTours] No tour documents found in Firestore.');
      return [];
    }

    const allTours = snapshot.docs.map(mapDocToData);

    if (allTours.length > 0) {
      console.log('[data.ts getTours] Data of first tour after mapping:', JSON.stringify(allTours[0], null, 2));
    }

    const filteredTours = allTours
      .filter((tour: Tour) => tour.title && tour.title.en) as Tour[];
    
    console.log(`[data.ts getTours] Returning ${filteredTours.length} tours after filtering.`);
    return filteredTours;

  } catch (e) {
    console.error("[data.ts getTours] Firestore error getting tours:", e);
    return [];
  }
}

export async function getTourBySlug(slug: string): Promise<Tour | null> {
    if (!slug) return null;
    const adminFirestore = getAdminFirestore();
    const toursCollection = adminFirestore.collection("tours");
    const locales = (await getLocalizationConfig())?.languages.map(l => l.code) || ['en'];

    const slugQueries = locales.map(locale => {
        return toursCollection.where(`slug.${locale}`, '==', slug).limit(1).get();
    });

    try {
        const snapshots = await Promise.all(slugQueries);
        for (const [index, snapshot] of snapshots.entries()) {
            if (!snapshot.empty) {
                const doc = snapshot.docs[0];
                return mapDocToData<Tour>(doc);
            }
        }
        console.warn(`[data.ts getTourBySlug] Tour with slug "${slug}" not found in any locale.`);
        return null;
    } catch (e) {
        console.error(`[data.ts getTourBySlug] Firestore error getting tour by slug:`, e);
        return null;
    }
}

export async function getTour(id: string): Promise<Tour | null> {
    const adminFirestore = getAdminFirestore();
    const tourDocRef = adminFirestore.doc(`tours/${id}`);
    const docSnap = await tourDocRef.get();
    if (docSnap.exists) {
        return mapDocToData<Tour>(docSnap);
    } else {
        return null;
    }
}

export async function saveTour(tourData: Partial<Tour>, id?: string) {
    const adminFirestore = getAdminFirestore();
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
            const tourDocRef = adminFirestore.doc(`tours/${id}`);
            await tourDocRef.set(dataToSave, { merge: true });
        } else {
            dataToSave.createdAt = FieldValue.serverTimestamp();
            await adminFirestore.collection("tours").add(dataToSave);
        }
    } catch (error) {
        console.error("Failed to save tour:", error);
        throw new Error(`Database operation failed: ${(error as Error).message}`);
    }
}

export async function deleteTour(id: string) {
    const adminFirestore = getAdminFirestore();
    const tourDocRef = adminFirestore.doc(`tours/${id}`);
    await tourDocRef.delete();
}

// Posts
export async function getPosts(): Promise<Post[]> {
    const adminFirestore = getAdminFirestore();
    const postsCollection = adminFirestore.collection("posts");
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
    const adminFirestore = getAdminFirestore();
    const postDocRef = adminFirestore.doc(`posts/${id}`);
    const docSnap = await postDocRef.get();
    if (docSnap.exists) {
        return mapDocToData<Post>(docSnap);
    } else {
        return null;
    }
}

export async function savePost(post: Partial<Post>, id?: string) {
    const adminFirestore = getAdminFirestore();
    const dataToSave: any = { ...post };

    if (id) {
        const postDocRef = adminFirestore.doc(`posts/${id}`);
        await postDocRef.set(dataToSave, { merge: true });
    } else {
        dataToSave.createdAt = FieldValue.serverTimestamp();
        await adminFirestore.collection("posts").add(dataToSave);
    }
}

export async function deletePost(id: string) {
    const adminFirestore = getAdminFirestore();
    const postDocRef = adminFirestore.doc(`posts/${id}`);
    await postDocRef.delete();
}

// Categories
export async function getCategories(): Promise<Category[]> {
  const adminFirestore = getAdminFirestore();
  const categoriesCollection = adminFirestore.collection("categories");
  try {
    const snapshot = await categoriesCollection.get();
    return snapshot.docs.map((doc) => mapDocToData<Category>(doc));
  } catch (e) {
    console.error("Error getting categories:", e)
    return [];
  }
}

export async function saveCategory(category: Partial<Category>, id?: string) {
    const adminFirestore = getAdminFirestore();
    const dataToSave = { ...category };
    if (id) {
        const categoryDocRef = adminFirestore.doc(`categories/${id}`);
        await categoryDocRef.set(dataToSave, { merge: true });
    } else {
        await adminFirestore.collection("categories").add(dataToSave);
    }
}

export async function deleteCategory(id: string) {
    const adminFirestore = getAdminFirestore();
    const categoryDocRef = adminFirestore.doc(`categories/${id}`);
    await categoryDocRef.delete();
}

// Sliders
export async function getSliders(): Promise<Slider[]> {
    const adminFirestore = getAdminFirestore();
    const slidersCollection = adminFirestore.collection("sliders");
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
    const adminFirestore = getAdminFirestore();
    const dataToSave = {
        ...slider,
        order: Number(slider.order) || 0,
        overlayOpacity: Number(slider.overlayOpacity) || 0,
    }
    if (id) {
        const sliderDocRef = adminFirestore.doc(`sliders/${id}`);
        await sliderDocRef.set(dataToSave, { merge: true });
    } else {
        await adminFirestore.collection("sliders").add(dataToSave);
    }
}

export async function deleteSlider(id: string) {
    const adminFirestore = getAdminFirestore();
    const sliderDocRef = adminFirestore.doc(`sliders/${id}`);
    await sliderDocRef.delete();
}

// Testimonials
export async function getTestimonials(): Promise<Testimonial[]> {
  const adminFirestore = getAdminFirestore();
  const testimonialsCollection = adminFirestore.collection("testimonials");
  try {
    const snapshot = await testimonialsCollection.get();
    return snapshot.docs.map((doc) => mapDocToData<Testimonial>(doc));
  } catch (e) {
    console.error("Error getting testimonials:", e);
    return [];
  }
}

export async function saveTestimonial(testimonial: Partial<Testimonial>, id?: string) {
    const adminFirestore = getAdminFirestore();
    if (id) {
        const testimonialDocRef = adminFirestore.doc(`testimonials/${id}`);
        await testimonialDocRef.set(testimonial, { merge: true });
    } else {
        await adminFirestore.collection("testimonials").add(testimonial);
    }
}

export async function deleteTestimonial(id: string) {
    const adminFirestore = getAdminFirestore();
    const testimonialDocRef = adminFirestore.doc(`testimonials/${id}`);
    await testimonialDocRef.delete();
}

// Localization
export async function getLocalizationConfig(): Promise<LocalizationConfig | null> {
    const adminFirestore = getAdminFirestore();
    const configDocRef = adminFirestore.doc("localization/site");
    try {
        const docSnap = await configDocRef.get();
        if (docSnap.exists) {
            const data = docSnap.data() as any;

            // Data migration: Handle old string-based languages
            const languages = (data.languages || []).map((lang: any) => {
                if (typeof lang === 'string') {
                    // This handles the "en,English" format
                    const parts = lang.split(',');
                    if (parts.length === 2) {
                        return { code: parts[0], name: parts[1] };
                    }
                    // This handles just "en" format
                    return { code: lang, name: lang };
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
        console.error("Error fetching localization config, returning default. Error:", e);
        return { languages: [], currencies: [] };
    }
}


export async function saveLocalizationConfig(config: Partial<LocalizationConfig>) {
    const adminFirestore = getAdminFirestore();
    const configDocRef = adminFirestore.doc("localization/site");
    const dataToSave = {
        ...config,
        languages: config.languages?.map(lang => ({ code: lang.code, name: lang.name })) || [],
    };
    await configDocRef.set(dataToSave, { merge: true });
}

export async function getLocalizations(): Promise<LocalizationString[]> {
    const adminFirestore = getAdminFirestore();
    const localizationsCollection = adminFirestore.collection("localizations");
    try {
        const snapshot = await localizationsCollection.get();
        return snapshot.docs.map((doc) => mapDocToData<LocalizationString>(doc));
    } catch(e) {
         console.error("Error getting localizations:", e);
        return [];
    }
}

export async function saveLocalization(localizationData: Partial<LocalizationString>, id?: string) {
    const adminFirestore = getAdminFirestore();
    if (id) {
        await adminFirestore.doc(`localizations/${id}`).set(localizationData, { merge: true });
    } else {
        await adminFirestore.collection("localizations").add(localizationData);
    }
}

export async function deleteLocalization(id: string) {
    const adminFirestore = getAdminFirestore();
    await adminFirestore.doc(`localizations/${id}`).delete();
}


// Settings
export async function getSiteSettings(): Promise<SiteSettings | null> {
    const adminFirestore = getAdminFirestore();
    const settingsDocRef = adminFirestore.doc("settings/site");
    const docSnap = await settingsDocRef.get();
    if (docSnap.exists) {
        return docSnap.data() as SiteSettings;
    } else {
        console.warn("Site settings document not found at /settings/site");
        return null;
    }
}

export async function saveSiteSettings(settings: Partial<SiteSettings>) {
    const adminFirestore = getAdminFirestore();
    const settingsDocRef = adminFirestore.doc("settings/site");
    const dataToSave = { ...settings };
    await settingsDocRef.set(dataToSave, { merge: true });
}

// Subscribers
export async function getSubscribers(): Promise<Subscriber[]> {
    const adminFirestore = getAdminFirestore();
    const subscribersCollection = adminFirestore.collection("subscribers");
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
    const adminFirestore = getAdminFirestore();
    const subscriberData = {
        email,
        subscribedAt: FieldValue.serverTimestamp(),
    };
    await adminFirestore.collection("subscribers").add(subscriberData);
}

// Orders
export async function getOrders(): Promise<Order[]> {
    const adminFirestore = getAdminFirestore();
    const ordersCollection = adminFirestore.collection("orders");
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
    const adminFirestore = getAdminFirestore();
    const dataToSave = {
        ...orderData,
        createdAt: FieldValue.serverTimestamp(),
        status: 'pending',
    };
    await adminFirestore.collection("orders").add(dataToSave);
}

// Users
export async function getUsers(): Promise<UserProfile[]> {
    const adminFirestore = getAdminFirestore();
    const usersCollection = adminFirestore.collection("users");
    try {
        const snapshot = await usersCollection.get();
        return snapshot.docs.map(doc => mapDocToData<UserProfile>(doc));
    } catch (e) {
        console.error("Error getting users:", e);
        return [];
    }
}


export async function getUserCount(): Promise<number> {
    const adminFirestore = getAdminFirestore();
    try {
        const snapshot = await adminFirestore.collection("users").count().get();
        return snapshot.data().count;
    } catch(e) {
        console.error("Error getting user count:", e);
        return 0;
    }
}

export async function saveUser(uid: string, data: Partial<UserProfile>) {
    const adminFirestore = getAdminFirestore();
    const userDocRef = adminFirestore.doc(`users/${uid}`);
    await userDocRef.set(data, { merge: true });
}
