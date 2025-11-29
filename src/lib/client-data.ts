
'use client';
import { firestore, storage, auth } from '@/firebase/client'; // Use the new central client export
import { collection, getDocs, doc, getDoc, query, where, limit, orderBy, Timestamp, addDoc, setDoc, deleteDoc, serverTimestamp, increment, arrayUnion } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";
import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency, LocalizationConfig, LocalizationString, UserProfile, Content, Visit, GalleryImage, GalleryAlbum, Role, OrderLogEntry, OrderStatus } from "./definitions";
import { Locale, i18n } from '@/i18n-config';
import { format, subDays } from 'date-fns';
import { getAuth } from 'firebase/auth';
import { errorEmitter } from './error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from './errors';


// Client-side helper to map and serialize document data
export function mapAndSerialize<T>(doc: { id: string; data: () => any }): T {
  const data = doc.data();
  // Helper to convert Timestamps
  const convertTimestamps = (data: any): any => {
    if (!data) return data;
    if (Array.isArray(data)) {
      return data.map(item => convertTimestamps(item));
    }
    if (data instanceof Timestamp) {
      return data.toDate().toISOString();
    }
    if (typeof data === 'object' && data !== null) {
      const newObj: { [key: string]: any } = {};
      for (const key in data) {
        if (Object.prototype.hasOwnProperty.call(data, key)) {
          newObj[key] = convertTimestamps(data[key]);
        }
      }
      return newObj;
    }
    return data;
  }
  const serializedData = convertTimestamps(data);
  return { id: doc.id, ...serializedData } as T;
}


// Helper function to remove undefined values from an object
function removeUndefinedValues(obj: any): any {
    if (obj === null || obj === undefined) {
        return obj;
    }
    if (Array.isArray(obj)) {
        return obj.map(removeUndefinedValues);
    }
    if (typeof obj === 'object') {
        return Object.keys(obj).reduce((acc, key) => {
            const value = obj[key];
            if (value !== undefined) {
                acc[key] = removeUndefinedValues(value);
            }
            return acc;
        }, {} as any);
    }
    return obj;
}


// Generic Save
export async function saveDocument<T>(collectionName: string, data: Partial<T>, id?: string): Promise<string> {
    const cleanData = removeUndefinedValues(data);
    
    const dataToSave: any = { ...cleanData };
    if (id) {
        const docRef = doc(firestore, collectionName, id);
        setDoc(docRef, dataToSave, { merge: true }).catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: docRef.path,
                operation: 'update',
                requestResourceData: dataToSave,
            });
            errorEmitter.emit('permission-error', permissionError);
        });
        return id;
    } else {
        dataToSave.createdAt = serverTimestamp();
        const docRef = await addDoc(collection(firestore, collectionName), dataToSave).catch(async (serverError) => {
             const permissionError = new FirestorePermissionError({
                path: collectionName,
                operation: 'create',
                requestResourceData: dataToSave,
            });
            errorEmitter.emit('permission-error', permissionError);
            // Return a resolved promise with a dummy ID to prevent downstream errors
            return Promise.resolve({ id: 'error-id' });
        });
        return docRef.id;
    }
}

// Generic Delete
export async function deleteDocument(collectionName: string, id: string): Promise<void> {
    const docRef = doc(firestore, collectionName, id);
    deleteDoc(docRef).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
    });
}

// Generic Fetch
export async function getDocuments<T>(collectionName: string): Promise<T[]> {
  const coll = collection(firestore, collectionName);
  try {
    const snapshot = await getDocs(coll);
    return snapshot.docs.map(doc => mapAndSerialize<T>(doc as any));
  } catch (e) {
    console.error(`[client-data.ts] Firestore error getting collection '${collectionName}':`, e);
    return [];
  }
}

export async function getDocument<T>(collectionName: string, id: string): Promise<T | null> {
    const docRef = doc(firestore, collectionName, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return mapAndSerialize<T>(docSnap as any);
    } else {
        return null;
    }
}


// Tour Client Actions
export async function saveTourClient(tourData: Partial<Tour>, id?: string) {
    const dataToSave: any = { ...tourData };
    
    if (dataToSave.itinerary && typeof dataToSave.itinerary !== 'string') {
        dataToSave.itinerary = JSON.stringify(dataToSave.itinerary);
    }
    if (typeof dataToSave.included === 'string') {
        dataToSave.included = dataToSave.included.split('\n').filter(s => s.trim() !== '');
    } else {
        dataToSave.included = [];
    }
    if (typeof dataToSave.notIncluded === 'string') {
        dataToSave.notIncluded = dataToSave.notIncluded.split('\n').filter(s => s.trim() !== '');
    } else {
        dataToSave.notIncluded = [];
    }
    
    if (id && typeof dataToSave.isPublished === 'undefined') {
        const existingDoc = await getDoc(doc(firestore, 'tours', id));
        if (existingDoc.exists() && typeof existingDoc.data().isPublished === 'undefined') {
            dataToSave.isPublished = true;
        }
    } else if (!id && typeof dataToSave.isPublished === 'undefined') {
        dataToSave.isPublished = true;
    }
    
    if (!id) {
        dataToSave.createdAt = serverTimestamp();
    }
    return saveDocument('tours', dataToSave, id);
}
export async function deleteTourClient(id: string) {
    return deleteDocument('tours', id);
}

// Post Client Actions
export async function savePostClient(postData: Partial<Post>, id?: string) {
    const dataToSave: any = { ...postData };

    if (!id) {
      dataToSave.createdAt = serverTimestamp();
    }
    if(postData.isPublished && !postData.publishedAt) {
        dataToSave.publishedAt = serverTimestamp();
    }
    return saveDocument('posts', dataToSave, id);
}
export async function deletePostClient(id: string) {
    return deleteDocument('posts', id);
}

// Category Client Actions
export async function saveCategoryClient(categoryData: Partial<Category>, id?: string) {
    return saveDocument('categories', categoryData, id);
}
export async function deleteCategoryClient(id: string) {
    return deleteDocument('categories', id);
}

// Slider Client Actions
export async function saveSliderClient(sliderData: Partial<Slider>, id?: string) {
     const dataToSave: any = {
        ...sliderData,
        order: Number(sliderData.order) || 0,
        overlayOpacity: Number(sliderData.overlayOpacity) || 0,
    };
    return saveDocument('sliders', dataToSave, id);
}
export async function deleteSliderClient(id: string) {
    return deleteDocument('sliders', id);
}

// Testimonial Client Actions
export async function saveTestimonialClient(testimonialData: Partial<Testimonial>, id?: string) {
    return saveDocument('testimonials', testimonialData, id);
}
export async function deleteTestimonialClient(id: string) {
    return deleteDocument('testimonials', id);
}

// Settings Client Actions
export async function saveSiteSettingsClient(settingsData: Partial<SiteSettings>) {
    const dataToSave: any = { ...settingsData };
    return saveDocument('settings', dataToSave, 'site');
}

export async function saveLocalizationConfigClient(config: Partial<LocalizationConfig>) {
    await saveSiteSettingsClient({
        defaultLanguage: config.languages?.[0]?.code,
        defaultCurrency: config.currencies?.[0]?.code,
    });
    const configToSave = {
        ...config,
        languages: config.languages?.map(l => ({ code: l.code, name: l.name, direction: l.direction || 'ltr', published: l.published ?? true })) || [],
        currencies: config.currencies?.map(c => ({...c, published: c.published ?? true})) || []
    }
    return saveDocument('localization', configToSave, 'site');
}

// Content/Localization String Client Actions
export async function saveContentClient(contentData: Partial<LocalizationString>, id?: string) {
    if (!id) {
       if (!contentData.key) throw new Error("Key is required for new content.");
       id = contentData.key;
    }
    const dataToSave = { value: contentData.value, key: contentData.key };
    return saveDocument('content', dataToSave, id);
}
export async function deleteContentClient(id: string) {
    return deleteDocument('content', id);
}

// Subscriber Client Action
export async function saveSubscriberClient(email: string) {
    return saveDocument('subscribers', { email, subscribedAt: serverTimestamp() });
}

// Order Client Action
export async function saveOrderClient(orderData: Partial<Omit<Order, 'id' | 'createdAt'>>, id?: string) {
    const dataToSave: any = { ...orderData };
    if (!id) {
        // Correctly set status based on what kind of order it is
        if (orderData.tourId === 'contact-form') {
            dataToSave.status = 'inquiry';
        } else {
            dataToSave.status = orderData.status || 'pending';
        }
        
        dataToSave.createdAt = serverTimestamp();
        
        const initialLog: Partial<OrderLogEntry> = {
            action: `Order created with status: ${dataToSave.status}`,
            timestamp: new Date().toISOString(),
            userEmail: orderData.customerEmail || 'Customer',
            userId: orderData.customerEmail || 'customer-unauthed',
        };
        dataToSave.history = [initialLog];
        
        const collRef = collection(firestore, "orders");
        addDoc(collRef, dataToSave).catch(async (serverError) => {
             const permissionError = new FirestorePermissionError({
                path: collRef.path,
                operation: 'create',
                requestResourceData: dataToSave,
            });
            errorEmitter.emit('permission-error', permissionError);
        });

    } else {
        const docRef = doc(firestore, 'orders', id);
        if (dataToSave.history) {
            const newHistoryEntry = dataToSave.history[dataToSave.history.length - 1];
            delete dataToSave.history; 
             setDoc(docRef, { ...dataToSave, history: arrayUnion(newHistoryEntry) }, { merge: true }).catch(async (serverError) => {
                 const permissionError = new FirestorePermissionError({
                    path: docRef.path,
                    operation: 'update',
                    requestResourceData: dataToSave,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
        }
        setDoc(docRef, dataToSave, { merge: true }).catch(async (serverError) => {
             const permissionError = new FirestorePermissionError({
                path: docRef.path,
                operation: 'update',
                requestResourceData: dataToSave,
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    }
}


// User Client Actions
export async function saveUserClient(userData: Partial<UserProfile>, id?: string) {
    const userId = id || userData.uid;
    if (!userId) {
        throw new Error("UID is required to create or update a user profile.");
    }
    return saveDocument('users', userData, userId);
}

export async function updateUserRoleClient(uid: string, roleId: string) {
    if (!uid) {
        throw new Error("User UID is required to update a role.");
    }
    return saveUserClient({ roleId }, uid);
}

export async function deleteUserClient(uid: string): Promise<void> {
    if (!uid) throw new Error("UID is required to delete a user.");
    // This is a placeholder. Deleting a user from Auth requires Admin SDK,
    // which should be done in a server action or cloud function.
    // For now, we only delete the Firestore document.
    // A cloud function could be triggered on user deletion from Auth to clean up this doc.
    console.warn("deleteUserClient only deletes the Firestore user profile, not the Auth user. A server-side implementation is needed for full deletion.");
    await deleteDocument('users', uid);
}

// Role Client Actions
export async function saveRoleClient(roleData: Partial<Role>, id?: string) {
    return saveDocument('roles', roleData, id);
}
export async function deleteRoleClient(id: string) {
    // Before deleting a role, you might want to re-assign users with this role to a default role.
    // This logic is complex for a simple delete, so for now we just delete the role.
    // A more robust solution would query users by roleId and update them.
    return deleteDocument('roles', id);
}


export async function deleteGalleryImageClient(id: string, fileUrl: string): Promise<void> {
    if (fileUrl && fileUrl.includes('firebasestorage.googleapis.com')) {
      try {
        const fileRef = ref(storage, fileUrl);
        await deleteObject(fileRef);
      } catch (error: any) {
        // Log the error but don't block deletion of the Firestore doc
        if (error.code !== 'storage/object-not-found') {
          console.warn(`Failed to delete file from storage: ${fileUrl}. Error: ${error.message}`);
        }
      }
    }
    // Delete the document from Firestore regardless of storage deletion status
    return deleteDocument('gallery-images', id);
}


// Data Fetching Functions
export async function getToursClient(includeAll: boolean = false): Promise<Tour[]> {
  const toursCollection = collection(firestore, "tours");
  let toursQuery: any;

  if (includeAll) {
    toursQuery = query(toursCollection);
  } else {
    // Correctly query for published tours
    toursQuery = query(toursCollection, where('isPublished', '==', true));
  }

  try {
    const snapshot = await getDocs(toursQuery);
    if (snapshot.empty) {
      console.warn("[client-data.ts] getToursClient: No tours found with current query.", { includeAll });
      return [];
    }
    return snapshot.docs.map(doc => mapAndSerialize<Tour>(doc as any));
  } catch (e) {
    console.error("[client-data.ts] Firestore error getting tours:", e);
    return [];
  }
}

export async function getPostsClient(includeAll: boolean = false, limitNum?: number): Promise<Post[]> {
  const postsCollection = collection(firestore, "posts");
  let postsQuery: any;

  if (includeAll) {
    // For the admin panel, fetch all posts and sort client-side
    postsQuery = query(postsCollection);
  } else {
    // For the public site, fetch only published posts
    postsQuery = query(
      postsCollection, 
      where('isPublished', '==', true)
    );
  }
  
  try {
    const snapshot = await getDocs(postsQuery);
    let posts = snapshot.docs.map(doc => mapAndSerialize<Post>(doc as any));
    
    // Always sort client-side to avoid index issues and ensure consistency,
    // especially for the public site where we filter and sort.
    posts.sort((a, b) => {
        const dateA = new Date(a.publishedAt || a.createdAt || 0).getTime();
        const dateB = new Date(b.publishedAt || b.createdAt || 0).getTime();
        return dateB - dateA;
    });

    if (limitNum) {
        return posts.slice(0, limitNum);
    }

    return posts;
  } catch (e) {
     console.error("[client-data.ts] Firestore error getting posts:", e);
      return []; 
  }
}


export async function getPostBySlugClient(slug: string, lang: Locale): Promise<Post | null> {
    if (!slug) return null;
    const postsCollection = collection(firestore, 'posts');
    const localesToSearch = i18n.locales;

    try {
        for (const locale of localesToSearch) {
            const q = query(postsCollection, where(`slug.${locale}`, '==', slug), limit(1));
            const snapshot = await getDocs(q);
            if (!snapshot.empty) {
                return mapAndSerialize<Post>(snapshot.docs[0] as any);
            }
        }
        console.warn(`[client-data.ts] Post with slug "${slug}" not found in any language.`);
        return null;
    } catch (e) {
        console.error(`[client-data.ts] Firestore error getting post by slug:`, e);
        return null;
    }
}


export async function getSlidersClient(): Promise<Slider[]> {
  const slidersQuery = query(collection(firestore, "sliders"), orderBy('order'));
  try {
    const snapshot = await getDocs(slidersQuery);
    return snapshot.docs.map(doc => mapAndSerialize<Slider>(doc as any));
  } catch (e) {
    console.error("[client-data.ts] Firestore error getting sliders:", e);
    return [];
  }
}

export async function getTestimonialsClient(includeAll: boolean = false): Promise<Testimonial[]> {
    let testimonialsQuery = query(collection(firestore, 'testimonials'));
    if (!includeAll) {
        testimonialsQuery = query(testimonialsQuery, where('isVisible', '==', true));
    }
    try {
        const snapshot = await getDocs(testimonialsQuery);
        return snapshot.docs.map(doc => mapAndSerialize<Testimonial>(doc as any));
    } catch (e) {
        console.error("[client-data.ts] Firestore error getting testimonials:", e);
        return [];
    }
}


export async function getTourBySlugClient(slug: string): Promise<Tour | null> {
    if (!slug) return null;
    const toursCollection = collection(firestore, 'tours');
    const localesToSearch = i18n.locales;

    try {
        for (const locale of localesToSearch) {
            const q = query(toursCollection, where(`slug.${locale}`, '==', slug), limit(1));
            const snapshot = await getDocs(q);
            if (!snapshot.empty) {
                return mapAndSerialize<Tour>(snapshot.docs[0] as any);
            }
        }
        console.warn(`[client-data.ts] Tour with slug "${slug}" not found in any language.`);
        return null;
    } catch (e) {
        console.error(`[client-data.ts] Firestore error getting tour by slug:`, e);
        return null;
    }
}

export async function getSiteSettingsClient(): Promise<SiteSettings | null> {
    const settingsDocRef = doc(firestore, "settings/site");
    const docSnap = await getDoc(settingsDocRef);
    if (docSnap.exists()) {
        return docSnap.data() as SiteSettings;
    } else {
        console.warn("Site settings document not found at /settings/site");
        return null;
    }
}

export async function getLocalizationConfigClient(): Promise<LocalizationConfig | null> {
    const configDocRef = doc(firestore, "localization/site");
    try {
        const docSnap = await getDoc(configDocRef);
        if (docSnap.exists()) {
            return docSnap.data() as LocalizationConfig;
        }
        return { languages: [], currencies: [] };
    } catch (e) {
        console.error("Error fetching localization config:", e);
        return { languages: [], currencies: [] };
    }
}


export async function getHomePageDataClient() {
    try {
        const [sliders, tours, posts, settings] = await Promise.all([
            getSlidersClient(),
            getToursClient(),
            getPostsClient(false, 3),
            getSiteSettingsClient()
        ]);
        return { sliders, tours, posts, settings };
    } catch (error) {
        console.error("Error fetching home page data on client:", error);
        return { sliders: [], tours: [], posts: [], settings: null };
    }
}


export async function getCategoriesClient(): Promise<Category[]> {
  const categoriesCollection = collection(firestore, "categories");
  try {
    const snapshot = await getDocs(categoriesCollection);
    return snapshot.docs.map((doc) => mapAndSerialize<Category>(doc as any));
  } catch (e) {
    console.error("Error getting categories:", e)
    return [];
  }
}


export async function getUsersClient(): Promise<UserProfile[]> {
    const usersCollection = collection(firestore, "users");
    try {
        const snapshot = await getDocs(usersCollection);
        return snapshot.docs.map(doc => mapAndSerialize<UserProfile>(doc as any));
    } catch (e) {
        console.error("Error getting users:", e);
        return [];
    }
}

export async function getRolesClient(): Promise<Role[]> {
  const rolesCollection = collection(firestore, "roles");
  try {
    const snapshot = await getDocs(rolesCollection);
    return snapshot.docs.map(doc => mapAndSerialize<Role>(doc as any));
  } catch (e) {
    console.error("Error getting roles:", e);
    return [];
  }
}

export async function getSubscribersClient(): Promise<Subscriber[]> {
    const subscribersCollection = collection(firestore, "subscribers");
    const q = query(subscribersCollection, orderBy("subscribedAt", "desc"));
    try {
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => mapAndSerialize<Subscriber>(doc as any));
    } catch (e) {
        console.error("Error getting subscribers:", e);
        return [];
    }
}

export async function getOrdersClient(): Promise<Order[]> {
    const ordersCollection = collection(firestore, "orders");
    const q = query(ordersCollection, orderBy("createdAt", "desc"));
    try {
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => mapAndSerialize<Order>(doc as any));
    } catch (e) {
        console.error("Error getting orders:", e);
        return [];
    }
}

export async function getVisitsClient(days?: number): Promise<Visit[]> {
    const visitsCollection = collection(firestore, 'visits');
    let q = query(visitsCollection, orderBy('date', 'asc'));

    if (days) {
        const startDate = subDays(new Date(), days - 1);
        const startDateString = format(startDate, 'yyyy-MM-dd');
        q = query(q, where('date', '>=', startDateString));
    }
    
    try {
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => mapAndSerialize<Visit>(doc as any));
    } catch (e) {
        console.error("Error getting visits:", e);
        return [];
    }
}

export async function getCategoriesPageDataClient() {
    try {
        const [allCategories, localizationConfig] = await Promise.all([
            getCategoriesClient(),
            getLocalizationConfigClient()
        ]);
        const languages: Language[] = (localizationConfig?.languages || []).map((lang: any) => {
             if (typeof lang === 'string') {
                const [code, name] = lang.split(',');
                return { code, name, direction: 'ltr', published: true };
            }
            return { ...lang, direction: lang.direction || 'ltr', published: lang.published ?? true };
        }).filter((lang: Language) => lang && lang.code && lang.name);
        
        return { allCategories, localizationConfig: { ...localizationConfig, languages } as unknown as LocalizationConfig };
    } catch (error) {
        console.error("Error fetching categories page data:", error);
        return { allCategories: [], localizationConfig: null };
    }
}

export async function getPostsPageDataClient() {
    try {
        const allPosts = await getPostsClient(true);
        return { allPosts };
    } catch (error) {
        console.error("Error fetching posts page data:", error);
        return { allPosts: [] };
    }
}

export async function getSlidersPageDataClient() {
    try {
        const [allSliders, localizationConfig] = await Promise.all([
            getSlidersClient(),
            getLocalizationConfigClient()
        ]);
        const languages: Language[] = (localizationConfig?.languages || []).map((lang: any) => {
            if (typeof lang === 'string') {
              const [code, name] = lang.split(',');
              return { code, name, direction: 'ltr', published: true };
            }
            return { ...lang, direction: lang.direction || 'ltr', published: lang.published ?? true };
        }).filter((lang: Language) => lang && lang.code && lang.name);

        return { allSliders, localizationConfig: { ...localizationConfig, languages } as unknown as LocalizationConfig };
    } catch (error) {
        console.error("Error fetching sliders page data:", error);
        return { allSliders: [], localizationConfig: null };
    }
}

export async function getTestimonialsPageDataClient() {
    try {
        const [allTestimonials, localizationConfig] = await Promise.all([
            getTestimonialsClient(true),
            getLocalizationConfigClient()
        ]);
        const languages: Language[] = (localizationConfig?.languages || []).map((lang: any) => {
             if (typeof lang === 'string') {
              const [code, name] = lang.split(',');
              return { code, name, direction: 'ltr', published: true };
            }
            return { ...lang, direction: lang.direction || 'ltr', published: lang.published ?? true };
        }).filter((lang: Language) => lang && lang.code && lang.name);

        return { allTestimonials, localizationConfig: { ...localizationConfig, languages } as unknown as LocalizationConfig };
    } catch (error) {
        console.error("Error fetching testimonials page data:", error);
        return { allTestimonials: [], localizationConfig: null };
    }
}

export async function getSettingsPageDataClient() {
    try {
        const [settings, localizationConfig] = await Promise.all([
            getSiteSettingsClient(),
            getLocalizationConfigClient(),
        ]);
        const languages: Language[] = (localizationConfig?.languages || []).map((lang: any) => {
            if (typeof lang === 'string') {
                const [code, name] = lang.split(',');
                return { code, name, direction: 'ltr', published: true };
            }
            return { ...lang, direction: lang.direction || 'ltr', published: lang.published ?? true };
        }).filter((lang: Language) => lang && lang.code && lang.name);

        return { settings, localizationConfig: { ...localizationConfig, languages } as unknown as LocalizationConfig };
    } catch (error) {
        console.error("Error fetching settings page data:", error);
        return { settings: null, localizationConfig: null };
    }
}

export async function getLocalizationsClient(): Promise<LocalizationString[]> {
    const contentCollection = collection(firestore, "content");
    try {
        const snapshot = await getDocs(contentCollection);
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                key: doc.id,
                value: data.value,
            } as LocalizationString;
        });
    } catch (e) {
        console.error("Error getting content localizations:", e);
        return [];
    }
}


export async function getLocalizationPageDataClient() {
    try {
        const [localizations, localizationConfig] = await Promise.all([
            getLocalizationsClient(),
            getLocalizationConfigClient()
        ]);
        return { localizations, localizationConfig };
    } catch (error) {
        console.error("Error fetching localization page data:", error);
        return { localizations: [], localizationConfig: null };
    }
}

export async function getGalleryImagesClient(): Promise<GalleryImage[]> {
  const imagesCollection = collection(firestore, "gallery-images");
  const q = query(imagesCollection, orderBy("createdAt", "desc"));
  try {
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => mapAndSerialize<GalleryImage>(doc as any));
  } catch (e) {
    console.error("[client-data.ts] Firestore error getting gallery images:", e);
    return [];
  }
}
