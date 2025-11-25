
import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency, LocalizationConfig, LocalizationString, UserProfile, Content } from "./definitions";
import { adminDb } from '@/firebase/admin';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { mapDocToData } from './client-data';

export { mapDocToData };

export async function getTour(id: string): Promise<Tour | null> {
    const tourDocRef = adminDb.doc(`tours/${id}`);
    const docSnap = await tourDocRef.get();
    if (docSnap.exists) {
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
            const tourDocRef = adminDb.doc(`tours/${id}`);
            await tourDocRef.set(dataToSave, { merge: true });
        } else {
            dataToSave.createdAt = FieldValue.serverTimestamp();
            await adminDb.collection("tours").add(dataToSave);
        }
    } catch (error) {
        console.error("Failed to save tour:", error);
        throw new Error(`Database operation failed: ${(error as Error).message}`);
    }
}

export async function deleteTour(id: string) {
    const tourDocRef = adminDb.doc(`tours/${id}`);
    await tourDocRef.delete();
}

export async function getPost(id: string): Promise<Post | null> {
    const postDocRef = adminDb.doc(`posts/${id}`);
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
        const postDocRef = adminDb.doc(`posts/${id}`);
        await postDocRef.set(dataToSave, { merge: true });
    } else {
        dataToSave.createdAt = FieldValue.serverTimestamp();
        await adminDb.collection("posts").add(dataToSave);
    }
}

export async function deletePost(id: string) {
    const postDocRef = adminDb.doc(`posts/${id}`);
    await postDocRef.delete();
}

export async function saveCategory(category: Partial<Category>, id?: string) {
    const dataToSave = { ...category };
    if (id) {
        const categoryDocRef = adminDb.doc(`categories/${id}`);
        await categoryDocRef.set(dataToSave, { merge: true });
    } else {
        await adminDb.collection("categories").add(dataToSave);
    }
}

export async function deleteCategory(id: string) {
    const categoryDocRef = adminDb.doc(`categories/${id}`);
    await categoryDocRef.delete();
}

export async function saveSlider(slider: Partial<Slider>, id?: string) {
    const dataToSave = {
        ...slider,
        order: Number(slider.order) || 0,
        overlayOpacity: Number(slider.overlayOpacity) || 0,
    }
    if (id) {
        const sliderDocRef = adminDb.doc(`sliders/${id}`);
        await sliderDocRef.set(dataToSave, { merge: true });
    } else {
        await adminDb.collection("sliders").add(dataToSave);
    }
}

export async function deleteSlider(id: string) {
    const sliderDocRef = adminDb.doc(`sliders/${id}`);
    await sliderDocRef.delete();
}

export async function saveTestimonial(testimonial: Partial<Testimonial>, id?: string) {
    if (id) {
        const testimonialDocRef = adminDb.doc(`testimonials/${id}`);
        await testimonialDocRef.set(testimonial, { merge: true });
    } else {
        await adminDb.collection("testimonials").add(testimonial);
    }
}

export async function deleteTestimonial(id: string) {
    const testimonialDocRef = adminDb.doc(`testimonials/${id}`);
    await testimonialDocRef.delete();
}

export async function getLocalizationConfig(): Promise<LocalizationConfig | null> {
    const configDocRef = adminDb.doc("localization/site");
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
    const configDocRef = adminDb.doc("localization/site");
    const dataToSave = {
        ...config,
        languages: config.languages?.map(lang => ({ code: lang.code, name: lang.name })) || [],
    };
    await configDocRef.set(dataToSave, { merge: true });
}

export async function getLocalizations(): Promise<Content[]> {
    const localizationsCollection = adminDb.collection("content");
    try {
        const snapshot = await localizationsCollection.get();
        return snapshot.docs.map((doc) => mapDocToData<Content>(doc));
    } catch(e) {
         console.error("Error getting localizations:", e);
        return [];
    }
}

export async function saveContent(content: Partial<Content>, id?: string) {
    const dataToSave = { ...content };
    if (id) {
        const contentDocRef = adminDb.doc(`content/${id}`);
        await contentDocRef.set(dataToSave, { merge: true });
    } else {
        if (!dataToSave.slug) throw new Error("Slug is required for new content.");
        const contentDocRef = adminDb.doc(`content/${dataToSave.slug}`);
        await contentDocRef.set(dataToSave);
    }
}


export async function saveLocalization(key: string, translations: { [key: string]: string }) {
    await adminDb.doc(`localization/${key}`).set({ key: key, translations: translations }, { merge: true });
}

export async function deleteLocalization(key: string) {
    await adminDb.doc(`localization/${key}`).delete();
}


// Settings
export async function getSiteSettings(): Promise<SiteSettings | null> {
    const settingsDocRef = adminDb.doc("settings/site");
    const docSnap = await settingsDocRef.get();
    if (docSnap.exists) {
        return docSnap.data() as SiteSettings;
    } else {
        console.warn("Site settings document not found at /settings/site");
        return null;
    }
}

export async function saveSiteSettings(settings: Partial<SiteSettings>) {
    const settingsDocRef = adminDb.doc("settings/site");
    const dataToSave = { ...settings };
    await settingsDocRef.set(dataToSave, { merge: true });
}

// Subscribers
export async function getSubscribers(): Promise<Subscriber[]> {
    const subscribersCollection = adminDb.collection("subscribers");
    const q = subscribersCollection.orderBy("subscribedAt", "desc");
    try {
        const snapshot = await q.get();
        return snapshot.docs.map(doc => mapDocToData<Subscriber>(doc));
    } catch (e) {
        console.error("Error getting subscribers:", e);
        return [];
    }
}

export async function saveSubscriber(subscriberData: Partial<Subscriber>) {
    await adminDb.collection("subscribers").add(subscriberData);
}

// Orders
export async function getOrders(): Promise<Order[]> {
    const ordersCollection = adminDb.collection("orders");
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
        createdAt: FieldValue.serverTimestamp(),
        status: 'pending',
    };
    await adminDb.collection("orders").add(dataToSave);
}

export async function getUserCount(): Promise<number> {
    try {
        const listUsersResult = await adminAuth.listUsers(1);
        return listUsersResult.users.length;
    } catch(e) {
        console.error("Error getting user count:", e);
        return 0;
    }
}

export async function saveUser(uid: string, data: Partial<UserProfile>) {
    const userDocRef = adminDb.doc(`users/${uid}`);
    await userDocRef.set(data, { merge: true });
}

export async function getUsers(): Promise<UserProfile[]> {
    const usersCollection = adminDb.collection("users");
    try {
        const snapshot = await usersCollection.get();
        return snapshot.docs.map(doc => mapDocToData<UserProfile>(doc));
    } catch (e) {
        console.error("Error getting users:", e);
        return [];
    }
}

export async function saveContentAction(contentData: Partial<Content>, id?: string) {
    if (id) {
        await saveContent(contentData, id);
    } else {
        await saveContent(contentData);
    }
}
export async function deleteContentAction(id: string) {
    await adminDb.doc(`content/${id}`).delete();
}
