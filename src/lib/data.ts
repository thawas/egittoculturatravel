

import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency, LocalizationConfig, LocalizationString, UserProfile, Content } from "./definitions";
// import { getAdminServices } from '@/firebase/admin'; // Commented out to avoid server crashes
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
// Re-export mapDocToData to be used in server actions if needed.
export { mapDocToData } from './client-data';

// Stubbing getAdminServices to prevent crashes.
const getAdminServices = async () => {
    console.error("getAdminServices is currently disabled to prevent server crashes.");
    throw new Error("Admin services are temporarily unavailable.");
}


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
async function mapAndSerialize<T>(doc: FirebaseFirestore.DocumentSnapshot): Promise<T> {
    const data = doc.data();
    const serializedData = serializeTimestamps(data);
    return { id: doc.id, ...serializedData } as T;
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

export async function saveTour(tourData: Partial<Tour>, id?: string) {
    const { adminDb } = await getAdminServices();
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

export async function savePost(post: Partial<Post>, id?: string) {
    const { adminDb } = await getAdminServices();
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
    const { adminDb } = await getAdminServices();
    const postDocRef = adminDb.doc(`posts/${id}`);
    await postDocRef.delete();
}

export async function saveCategory(category: Partial<Category>, id?: string) {
    const { adminDb } = await getAdminServices();
    const dataToSave = { ...category };
    if (id) {
        const categoryDocRef = adminDb.doc(`categories/${id}`);
        await categoryDocRef.set(dataToSave, { merge: true });
    } else {
        await adminDb.collection("categories").add(dataToSave);
    }
}

export async function deleteCategory(id: string) {
    const { adminDb } = await getAdminServices();
    const categoryDocRef = adminDb.doc(`categories/${id}`);
    await categoryDocRef.delete();
}

export async function saveSlider(slider: Partial<Slider>, id?: string) {
    const { adminDb } = await getAdminServices();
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
    const { adminDb } = await getAdminServices();
    const sliderDocRef = adminDb.doc(`sliders/${id}`);
    await sliderDocRef.delete();
}

export async function saveTestimonial(testimonial: Partial<Testimonial>, id?: string) {
    const { adminDb } = await getAdminServices();
    if (id) {
        const testimonialDocRef = adminDb.doc(`testimonials/${id}`);
        await testimonialDocRef.set(testimonial, { merge: true });
    } else {
        await adminDb.collection("testimonials").add(testimonial);
    }
}

export async function deleteTestimonial(id: string) {
    const { adminDb } = await getAdminServices();
    const testimonialDocRef = adminDb.doc(`testimonials/${id}`);
    await testimonialDocRef.delete();
}

export async function getLocalizationConfig(): Promise<LocalizationConfig | null> {
    const { adminDb } = await getAdminServices();
    const configDocRef = adminDb.doc("localization/site");
    try {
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


export async function saveLocalizationConfig(config: Partial<LocalizationConfig>) {
    const { adminDb } = await getAdminServices();
    const configDocRef = adminDb.doc("localization/site");
    const dataToSave = {
        ...config,
        languages: config.languages?.map(lang => ({ code: lang.code, name: lang.name })) || [],
    };
    await configDocRef.set(dataToSave, { merge: true });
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

export async function saveContent(content: Partial<Content>, id: string) {
    const { adminDb } = await getAdminServices();
    const dataToSave = { ...content };
    const contentDocRef = adminDb.doc(`content/${id}`);
    await contentDocRef.set(dataToSave, { merge: true });
}


export async function saveLocalization(key: string, translations: { [key: string]: string }) {
    const { adminDb } = await getAdminServices();
    await adminDb.doc(`localization/${key}`).set({ key: key, translations: translations }, { merge: true });
}

export async function deleteLocalization(key: string) {
    const { adminDb } = await getAdminServices();
    await adminDb.doc(`localization/${key}`).delete();
}


// Settings
export async function getSiteSettings(): Promise<SiteSettings | null> {
    const { adminDb } = await getAdminServices();
    const settingsDocRef = adminDb.doc("settings/site");
    const docSnap = await settingsDocRef.get();
    if (docSnap.exists) {
        return mapAndSerialize<SiteSettings>(docSnap);
    } else {
        console.warn("Site settings document not found at /settings/site");
        return null;
    }
}

export async function saveSiteSettings(settings: Partial<SiteSettings>) {
    const { adminDb } = await getAdminServices();
    const settingsDocRef = adminDb.doc("settings/site");
    const dataToSave = { ...settings };
    await settingsDocRef.set(dataToSave, { merge: true });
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

export async function saveSubscriber(subscriberData: Partial<Subscriber>) {
    const { adminDb } = await getAdminServices();
    await adminDb.collection("subscribers").add(subscriberData);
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

export async function saveContentAction(contentData: Partial<LocalizationString>, id: string) {
    const { adminDb } = await getAdminServices();
    if (!id) throw new Error("Key is required for new content.");
    const dataToSave = { value: contentData.value };
    await adminDb.doc(`content/${id}`).set(dataToSave, { merge: true });
}

export async function deleteContentAction(id: string) {
    const { adminDb } = await getAdminServices();
    await adminDb.doc(`content/${id}`).delete();
}
