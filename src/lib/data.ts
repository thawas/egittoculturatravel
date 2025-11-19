
'use server';

import { initializeFirebase } from "@/firebase";
import { getFirestore, collection, getDocs, doc, getDoc, query, where, FirestoreError, DocumentData, addDoc, updateDoc, deleteDoc, setDoc, Timestamp } from "firebase/firestore";
import { Tour, Testimonial, Slider, Category, Post, Localization, SiteSettings } from "./definitions";
import { errorEmitter, FirestorePermissionError } from "./errors";

const { firestore } = initializeFirebase();

function mapTourData(docData: DocumentData): Omit<Tour, 'id'> {
    const data = docData as any;
    return {
        title: data.title,
        slug: data.slug,
        description: data.description,
        price: data.price,
        duration_days: data.duration_days,
        duration_nights: data.duration_nights,
        featuredImage: data.imageUrl || data.featuredImage, // Use imageUrl from DB
        gallery: data.gallery,
        itinerary: data.itinerary,
        categoryIds: data.categoryIds,
        seo: data.seo,
    };
}

function parseItinerary(tourData: DocumentData): Tour {
    const tour: Tour = { id: tourData.id, ...mapTourData(tourData) } as Tour;
    
    if (typeof tour.itinerary === 'string' && tour.itinerary.trim().startsWith('[')) {
        try {
            tour.itinerary = JSON.parse(tour.itinerary);
        } catch (e) {
            console.error(`Failed to parse itinerary for tour ${tour.id}:`, e);
            tour.itinerary = []; 
        }
    } else if (!Array.isArray(tour.itinerary)) {
       tour.itinerary = [];
    }
    return tour;
}


export async function getTours(): Promise<Tour[]> {
  const toursCollection = collection(firestore, "tours");
  try {
    const snapshot = await getDocs(toursCollection);
    
    if (snapshot.empty) {
      return [];
    }
    
    return snapshot.docs
      .map((doc) => parseItinerary({ id: doc.id, ...doc.data() }))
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
            return parseItinerary({ id: doc.id, ...doc.data() });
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

export async function getTourById(id: string): Promise<Tour | null> {
    const tourDocRef = doc(firestore, "tours", id);
    try {
        const docSnap = await getDoc(tourDocRef);
        if (docSnap.exists()) {
            return parseItinerary({ id: docSnap.id, ...docSnap.data() });
        } else {
            return null;
        }
    } catch (e) {
        if (e instanceof FirestoreError && e.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
                path: `tours/${id}`,
                operation: 'get',
            });
            errorEmitter.emit('permission-error', permissionError);
        }
        throw e;
    }
}

export async function saveTour(tour: Partial<Tour>, id?: string) {
    const dataToSave: any = { ...tour };
    if (id) {
        const tourDocRef = doc(firestore, "tours", id);
        updateDoc(tourDocRef, dataToSave).catch(async (serverError) => {
             const permissionError = new FirestorePermissionError({
                path: tourDocRef.path,
                operation: 'update',
                requestResourceData: dataToSave
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    } else {
        addDoc(collection(firestore, "tours"), dataToSave).catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: 'tours',
                operation: 'create',
                requestResourceData: dataToSave
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    }
}

export async function deleteTour(id: string) {
    const tourDocRef = doc(firestore, "tours", id);
    deleteDoc(tourDocRef).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: tourDocRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
    });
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

    if (id) {
        const postDocRef = doc(firestore, "posts", id);
        updateDoc(postDocRef, dataToSave).catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: postDocRef.path,
                operation: 'update',
                requestResourceData: dataToSave
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    } else {
        dataToSave.createdAt = new Date();
        if (dataToSave.isPublished) {
            dataToSave.publishedAt = new Date();
        }
        addDoc(collection(firestore, "posts"), dataToSave).catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: 'posts',
                operation: 'create',
                requestResourceData: dataToSave
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    }
}

export async function deletePost(id: string) {
    const postDocRef = doc(firestore, "posts", id);
    deleteDoc(postDocRef).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: postDocRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
    });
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
    if (id) {
        const categoryDocRef = doc(firestore, "categories", id);
        updateDoc(categoryDocRef, category).catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: categoryDocRef.path,
                operation: 'update',
                requestResourceData: category
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    } else {
        addDoc(collection(firestore, "categories"), category).catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: 'categories',
                operation: 'create',
                requestResourceData: category
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    }
}

export async function deleteCategory(id: string) {
    const categoryDocRef = doc(firestore, "categories", id);
    deleteDoc(categoryDocRef).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: categoryDocRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
    });
}

// Sliders
export async function getSliders(): Promise<Slider[]> {
    const slidersCollection = collection(firestore, "sliders");
    try {
        const snapshot = await getDocs(slidersCollection);
        return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Slider));
    } catch (e) {
        console.error("Error getting sliders:", e);
        return [];
    }
}

export async function saveSlider(slider: Partial<Slider>, id?: string) {
    if (id) {
        const sliderDocRef = doc(firestore, "sliders", id);
        updateDoc(sliderDocRef, slider).catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: sliderDocRef.path,
                operation: 'update',
                requestResourceData: slider
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    } else {
        addDoc(collection(firestore, "sliders"), slider).catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: 'sliders',
                operation: 'create',
                requestResourceData: slider
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    }
}

export async function deleteSlider(id: string) {
    const sliderDocRef = doc(firestore, "sliders", id);
    deleteDoc(sliderDocRef).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: sliderDocRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
    });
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
        updateDoc(testimonialDocRef, testimonial).catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: testimonialDocRef.path,
                operation: 'update',
                requestResourceData: testimonial
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    } else {
        addDoc(collection(firestore, "testimonials"), testimonial).catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: 'testimonials',
                operation: 'create',
                requestResourceData: testimonial
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    }
}

export async function deleteTestimonial(id: string) {
    const testimonialDocRef = doc(firestore, "testimonials", id);
    deleteDoc(testimonialDocRef).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: testimonialDocRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
    });
}

// Localization
export async function getLocalizations(): Promise<Localization[]> {
    const localizationsCollection = collection(firestore, "localization");
    try {
        const snapshot = await getDocs(localizationsCollection);
        return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Localization));
    } catch (e) {
        console.error("Error getting localizations:", e);
        return [];
    }
}

export async function saveLocalization(localization: Partial<Localization>, id?: string) {
    const docId = id || localization.key;
    if (!docId) throw new Error("Localization key is required to save.");
    const locDocRef = doc(firestore, "localization", docId);
    setDoc(locDocRef, localization, { merge: true }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: locDocRef.path,
            operation: 'update',
            requestResourceData: localization
        });
        errorEmitter.emit('permission-error', permissionError);
    });
}

export async function deleteLocalization(id: string) {
    const locDocRef = doc(firestore, "localization", id);
    deleteDoc(locDocRef).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: locDocRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
    });
}

// Settings
export async function getSiteSettings(): Promise<SiteSettings | null> {
    const settingsDocRef = doc(firestore, "site", "config");
    try {
        const docSnap = await getDoc(settingsDocRef);
        if (docSnap.exists()) {
            return docSnap.data() as SiteSettings;
        } else {
            console.warn("Site settings document not found at /site/config");
            return null;
        }
    } catch (e) {
        console.error("Error getting site settings:", e);
        return null;
    }
}

export async function saveSiteSettings(settings: SiteSettings) {
    const settingsDocRef = doc(firestore, "site", "config");
    setDoc(settingsDocRef, settings, { merge: true }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: settingsDocRef.path,
            operation: 'update',
            requestResourceData: settings
        });
        errorEmitter.emit('permission-error', permissionError);
    });
}
