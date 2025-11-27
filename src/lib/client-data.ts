

'use client';
import { firestore, storage } from '@/firebase/client';
import { collection, getDocs, doc, getDoc, query, where, limit, orderBy, Timestamp, addDoc, setDoc, deleteDoc, serverTimestamp, increment } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";
import { Tour, Testimonial, Slider, Category, Post, SiteSettings, Subscriber, Order, Language, Currency, LocalizationConfig, LocalizationString, UserProfile, Content, Visit, GalleryImage } from "./definitions";
import { mapDocToData } from './utils';
import { Locale, i18n } from '@/i18n-config';
import { format, subDays } from 'date-fns';
import { migrateImageToServer } from './actions';
import { getAuth } from 'firebase/auth';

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
async function saveDocument<T>(collectionName: string, data: Partial<T>, id?: string): Promise<string> {
    const cleanData = removeUndefinedValues(data);
    
    const dataToSave: any = { ...cleanData };
    if (id) {
        const docRef = doc(firestore, collectionName, id);
        await setDoc(docRef, dataToSave, { merge: true });
        return id;
    } else {
        dataToSave.createdAt = serverTimestamp();
        const docRef = await addDoc(collection(firestore, collectionName), dataToSave);
        return docRef.id;
    }
}

// Generic Delete
async function deleteDocument(collectionName: string, id: string): Promise<void> {
    const docRef = doc(firestore, collectionName, id);
    await deleteDoc(docRef);
}

// --- Smart Image Migration Logic ---
async function migrateExternalImage(imageUrl: string, docId: string, fieldName: string): Promise<{ newUrl: string, backupUrl: string }> {
    if (!imageUrl || !imageUrl.startsWith('http') || imageUrl.includes('firebasestorage.googleapis.com')) {
        return { newUrl: imageUrl, backupUrl: '' }; // Not an external URL that needs migration
    }

    try {
        const result = await migrateImageToServer(imageUrl);

        if (result.newUrl !== imageUrl) {
             // Save a reference to the migrated image in the gallery
            const galleryImage: Partial<GalleryImage> = {
                originalUrl: result.newUrl,
                optimizedUrl: result.newUrl,
                thumbnailUrl: result.newUrl,
                externalUrlBackup: result.backupUrl,
                title: { en: `${fieldName} for ${docId}` },
                createdAt: serverTimestamp() as any,
                tags: [`migrated`, `docId:${docId}`, `field:${fieldName}`],
            };
            await addDoc(collection(firestore, "gallery-images"), galleryImage);
        }
        return result;

    } catch (error) {
        console.error(`Failed to migrate image ${imageUrl}:`, error);
        return { newUrl: imageUrl, backupUrl: '' }; // Return original URL on failure
    }
}


// Tour Client Actions
export async function saveTourClient(tourData: Partial<Tour>, id?: string) {
    const docId = id || `new-tour-${Date.now()}`;
    const dataToSave: any = { ...tourData };
    
    // --- Smart Image Migration ---
    if (dataToSave.imageUrl && dataToSave.imageUrl.startsWith('http')) {
        const { newUrl } = await migrateExternalImage(dataToSave.imageUrl, docId, 'tour-imageUrl');
        dataToSave.imageUrl = newUrl;
    }
    if (dataToSave.gallery && typeof dataToSave.gallery === 'string') {
        dataToSave.gallery = dataToSave.gallery.split('\n').filter(s => s.trim());
    }
    if (dataToSave.gallery && Array.isArray(dataToSave.gallery)) {
        const migratedGallery = await Promise.all(
            dataToSave.gallery.map((url: string, index: number) => 
                migrateExternalImage(url, docId, `tour-gallery-${index}`).then(res => res.newUrl)
            )
        );
        dataToSave.gallery = migratedGallery;
    }
    // --- End Smart Image Migration ---

    if (dataToSave.itinerary && typeof dataToSave.itinerary !== 'string') {
        dataToSave.itinerary = JSON.stringify(dataToSave.itinerary);
    }
    if (typeof dataToSave.included === 'string') {
        dataToSave.included = dataToSave.included.split('\n').filter(s => s.trim());
    }
    if (typeof dataToSave.notIncluded === 'string') {
        dataToSave.notIncluded = dataToSave.notIncluded.split('\n').filter(s => s.trim());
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
    const docId = id || `new-post-${Date.now()}`;
    const dataToSave: any = { ...postData };
     // --- Smart Image Migration ---
    if (dataToSave.imageUrl && dataToSave.imageUrl.startsWith('http')) {
        const { newUrl } = await migrateExternalImage(dataToSave.imageUrl, docId, 'post-imageUrl');
        dataToSave.imageUrl = newUrl;
    }
    // --- End Smart Image Migration ---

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
     const docId = id || `new-slider-${Date.now()}`;
     const dataToSave: any = {
        ...sliderData,
        order: Number(sliderData.order) || 0,
        overlayOpacity: Number(sliderData.overlayOpacity) || 0,
    };
     // --- Smart Image Migration ---
    if (dataToSave.imageUrl && dataToSave.imageUrl.startsWith('http')) {
        const { newUrl } = await migrateExternalImage(dataToSave.imageUrl, docId, 'slider-imageUrl');
        dataToSave.imageUrl = newUrl;
    }
    // --- End Smart Image Migration ---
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
     // --- Smart Image Migration for settings ---
    const imageFields: (keyof SiteSettings)[] = ['logoUrl', 'footerLogoUrl', 'faviconUrl', 'aiTripImageUrl'];
    for (const field of imageFields) {
        if (dataToSave[field] && typeof dataToSave[field] === 'string' && dataToSave[field].startsWith('http')) {
            const { newUrl } = await migrateExternalImage(dataToSave[field] as string, 'site-settings', field);
            dataToSave[field] = newUrl;
        }
    }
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
    const dataToSave: any = {
        ...orderData,
    };
    if (!id) {
        dataToSave.status = 'pending';
        dataToSave.createdAt = serverTimestamp();
        return addDoc(collection(firestore, "orders"), dataToSave);
    } else {
        const docRef = doc(firestore, 'orders', id);
        return setDoc(docRef, dataToSave, { merge: true });
    }
}

// User Client Actions
export async function saveUserClient(userData: UserProfile) {
    if (!userData.uid) {
        throw new Error("UID is required to create a user profile.");
    }
    const userDocRef = doc(firestore, 'users', userData.uid);
    await setDoc(userDocRef, userData, { merge: true });
    return userData.uid;
}

export async function updateUserRoleClient(uid: string, role: 'admin' | 'editor' | 'customer') {
    if (!uid) {
        throw new Error("User UID is required to update a role.");
    }
    const userDocRef = doc(firestore, 'users', uid);
    await setDoc(userDocRef, { role }, { merge: true });
}

// Gallery Image Client Actions
export async function saveGalleryImageClient(
  imageData: Partial<GalleryImage>,
  id: string | undefined,
  file: File,
  callbacks: {
    onProgress: (progress: number) => void;
    onStatusChange: (status: string) => void;
  }
): Promise<string> {
    const auth = getAuth();
    if (!auth.currentUser) {
        callbacks.onStatusChange("Error: Authentication Error - Please sign in again.");
        throw new Error("User is not authenticated.");
    }

    if (!file) {
        throw new Error("A file is required to save a gallery image.");
    }

    callbacks.onStatusChange("Uploading to Storage...");
    const storageRef = ref(storage, `gallery-images/${Date.now()}-${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    // 1. Upload to Storage and get URL
    const downloadURL = await new Promise<string>((resolve, reject) => {
        uploadTask.on(
            'state_changed',
            (snapshot) => {
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                callbacks.onProgress(progress);
            },
            (error) => {
                console.error("Upload to storage failed:", error);
                let errorMessage = "Error: Storage upload failed.";
                if (error.code === 'storage/unauthorized') {
                    errorMessage = "Error: You do not have permission to upload files.";
                }
                callbacks.onStatusChange(errorMessage);
                reject(error);
            },
            async () => {
                try {
                    const url = await getDownloadURL(uploadTask.snapshot.ref);
                    callbacks.onStatusChange("Creating Database Record...");
                    resolve(url);
                } catch (error) {
                    console.error("Failed to get download URL:", error);
                    callbacks.onStatusChange("Error: Could not get URL.");
                    reject(error);
                }
            }
        );
    });

    // 2. Prepare data for Firestore
    const dataToSave: Partial<GalleryImage> = {
        ...imageData,
        originalUrl: downloadURL,
        thumbnailUrl: downloadURL, // For simplicity, use same URL. Can be optimized later.
        title: imageData.title?.en ? imageData.title : { en: file.name.split('.').slice(0, -1).join('.') },
        createdAt: id ? undefined : serverTimestamp(),
    };

    // 3. Save document to Firestore
    try {
        const docId = await saveDocument('gallery-images', dataToSave, id);
        callbacks.onStatusChange("Complete!");
        return docId;
    } catch (error) {
        console.error("Failed to save Firestore document:", error);
        callbacks.onStatusChange("Error: Database save failed.");
        // Optional: Clean up storage if Firestore write fails
        deleteObject(ref(storage, downloadURL)).catch(e => console.error("Cleanup failed:", e));
        throw error;
    }
}


export async function deleteGalleryImageClient(id: string, fileUrl: string): Promise<void> {
    // Delete the file from storage
    if (fileUrl && fileUrl.includes('firebasestorage.googleapis.com')) {
        try {
            const fileRef = ref(storage, fileUrl);
            await deleteObject(fileRef);
        } catch (error: any) {
            // If the file doesn't exist, we can ignore the error.
            if (error.code !== 'storage/object-not-found') {
                console.error("Error deleting file from storage:", error);
                throw error; // Re-throw if it's not a 'not found' error
            }
        }
    }
    // Delete the document from Firestore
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
    return snapshot.docs.map(doc => mapDocToData<Tour>(doc as any));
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
    let posts = snapshot.docs.map(doc => mapDocToData<Post>(doc as any));
    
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
                return mapDocToData<Post>(snapshot.docs[0] as any);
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
    return snapshot.docs.map(doc => mapDocToData<Slider>(doc as any));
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
        return snapshot.docs.map(doc => mapDocToData<Testimonial>(doc as any));
    } catch (e) {
        console.error("[client-data.ts] Firestore error getting testimonials:", e);
        return [];
    }
}


export async function getTourBySlugClient(slug: string): Promise<Tour | null> {
    if (!slug) return null;
    const toursCollection = collection(firestore, 'tours');
    const q = query(toursCollection, where('slug', '==', slug), limit(1));
    try {
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
            console.warn(`[client-data.ts] Tour with slug "${slug}" not found.`);
            return null;
        }
        return mapDocToData<Tour>(snapshot.docs[0] as any);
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
    return snapshot.docs.map((doc) => mapDocToData<Category>(doc as any));
  } catch (e) {
    console.error("Error getting categories:", e)
    return [];
  }
}


export async function getUsersClient(): Promise<UserProfile[]> {
    const usersCollection = collection(firestore, "users");
    try {
        const snapshot = await getDocs(usersCollection);
        return snapshot.docs.map(doc => mapDocToData<UserProfile>(doc as any));
    } catch (e) {
        console.error("Error getting users:", e);
        return [];
    }
}

export async function getSubscribersClient(): Promise<Subscriber[]> {
    const subscribersCollection = collection(firestore, "subscribers");
    const q = query(subscribersCollection, orderBy("subscribedAt", "desc"));
    try {
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => mapDocToData<Subscriber>(doc as any));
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
        return snapshot.docs.map(doc => mapDocToData<Order>(doc as any));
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
        return snapshot.docs.map(doc => mapDocToData<Visit>(doc as any));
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

export async function incrementPageVisitClient() {
    const today = format(new Date(), 'yyyy-MM-dd');
    const visitDocRef = doc(firestore, 'visits', today);

    try {
        await setDoc(visitDocRef, {
            date: today,
            count: increment(1)
        }, { merge: true });
    } catch (error) {
        console.error("Failed to increment page visit count:", error);
    }
}

export async function getGalleryImagesClient(): Promise<GalleryImage[]> {
  const imagesCollection = collection(firestore, "gallery-images");
  const q = query(imagesCollection, orderBy("createdAt", "desc"));
  try {
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => mapDocToData<GalleryImage>(doc as any));
  } catch (e) {
    console.error("[client-data.ts] Firestore error getting gallery images:", e);
    return [];
  }
}
    

    
