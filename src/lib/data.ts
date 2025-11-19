

import { initializeFirebase } from "@/firebase";
import { getFirestore, collection, getDocs, doc, getDoc, query, where, FirestoreError, DocumentData, addDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { Tour, Testimonial, Slider, Category } from "./definitions";
import { errorEmitter } from "./errors";
import { Locale, i18n } from "@/i18n-config";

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
        featuredImage: data.imageUrl || data.featuredImage, // Map imageUrl to featuredImage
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
    } else if (tour.itinerary === undefined || tour.itinerary === null || !Array.isArray(tour.itinerary)) {
        tour.itinerary = [];
    }
    return tour;
}


export async function getTours(): Promise<Tour[]> {
  const toursCollection = collection(firestore, "tours");
  try {
    const snapshot = await getDocs(toursCollection);
    
    if (snapshot.empty) {
      console.log("No tours found.");
      return [];
    }
    
    return snapshot.docs
      .map((doc) => parseItinerary({ id: doc.id, ...doc.data() }))
      .filter(tour => tour.title && tour.slug);

  } catch (e) {
    console.error("Firestore error getting tours:", e);
    if (e instanceof FirestoreError && e.code === 'permission-denied') {
      errorEmitter.emit('permission-error', {
          operation: 'list',
          path: `tours`,
          error: e,
        });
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
    } catch (e) {
        console.error(`Firestore error getting tour by slug:`, e);
        if (e instanceof FirestoreError && e.code === 'permission-denied') {
            errorEmitter.emit('permission-error', {
                operation: 'list',
                path: `tours`,
                error: e,
            });
        }
    }
    

    console.log(`Tour with slug "${slug}" not found.`);
    return null;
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
            errorEmitter.emit('permission-error', {
                operation: 'get',
                path: `tours/${id}`,
                error: e,
            });
            return null;
        }
        throw e;
    }
}

export async function saveTour(tour: Partial<Tour>, id?: string) {
    const dataToSave: any = { ...tour };
    
    if (Array.isArray(dataToSave.itinerary)) {
        dataToSave.itinerary = JSON.stringify(dataToSave.itinerary);
    }
    
    // Map featuredImage back to imageUrl for saving to DB
    if (dataToSave.featuredImage) {
        dataToSave.imageUrl = dataToSave.featuredImage;
        delete dataToSave.featuredImage;
    }


    if (id) {
        const tourDocRef = doc(firestore, "tours", id);
        await updateDoc(tourDocRef, dataToSave);
    } else {
        await addDoc(collection(firestore, "tours"), dataToSave);
    }
}

export async function deleteTour(id: string) {
    const tourDocRef = doc(firestore, "tours", id);
    await deleteDoc(tourDocRef);
}


export async function getTestimonials(): Promise<Testimonial[]> {
  const testimonialsCollection = collection(firestore, "testimonials");
  try {
    const snapshot = await getDocs(testimonialsCollection);
    
    if (snapshot.empty) {
      return [];
    }
    
    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    } as Testimonial));

  } catch (e) {
    if (e instanceof FirestoreError && e.code === 'permission-denied') {
      errorEmitter.emit('permission-error', {
          operation: 'list',
          path: `testimonials`,
          error: e,
        });
        return [];
    }
    throw e;
  }
}

export async function getSliders(): Promise<Slider[]> {
    const slidersCollection = collection(firestore, "sliders");
    try {
        const snapshot = await getDocs(slidersCollection);
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        } as Slider));
    } catch (e) {
        if (e instanceof FirestoreError && e.code === 'permission-denied') {
            errorEmitter.emit('permission-error', {
                operation: 'list',
                path: 'sliders',
                error: e,
            });
            return [];
        }
        throw e;
    }
}

export async function getCategories(): Promise<Category[]> {
  const categoriesCollection = collection(firestore, "categories");
  try {
    const snapshot = await getDocs(categoriesCollection);
    if (snapshot.empty) {
      return [];
    }
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Category));
  } catch (e) {
    if (e instanceof FirestoreError && e.code === 'permission-denied') {
      errorEmitter.emit('permission-error', {
          operation: 'list',
          path: 'categories',
          error: e,
        });
        return [];
    }
    throw e;
  }
}
