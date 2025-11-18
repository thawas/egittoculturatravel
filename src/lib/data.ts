
import { initializeFirebase } from "@/firebase";
import { getFirestore, collection, getDocs, doc, getDoc, query, where, FirestoreError, DocumentData, addDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { Tour, Testimonial, Slider } from "./definitions";
import { errorEmitter } from "./errors";
import { Locale, i18n } from "@/i18n-config";

const { firestore } = initializeFirebase();

export async function getTours(): Promise<Tour[]> {
  const toursCollection = collection(firestore, "tours");
  try {
    const snapshot = await getDocs(toursCollection);
    
    if (snapshot.empty) {
      return [];
    }
    
    return snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      } as Tour))
      .filter(tour => tour.title && tour.slug);

  } catch (e) {
    if (e instanceof FirestoreError && e.code === 'permission-denied') {
      errorEmitter.emit('permission-error', {
          operation: 'list',
          path: `tours`,
          error: e,
        });
        return [];
    }
    throw e;
  }
}

export async function getTourBySlug(slug: string): Promise<Tour | null> {
    const toursCollection = collection(firestore, "tours");
    
    const allLangs = i18n.locales;

    for (const l of allLangs) {
        const qLang = query(toursCollection, where(`slug.${l}`, '==', slug));
        try {
            const snapshotLang = await getDocs(qLang);
            if (snapshotLang && !snapshotLang.empty) {
                const doc = snapshotLang.docs[0];
                return { id: doc.id, ...doc.data() } as Tour;
            }
        } catch (e) {
            if (e instanceof FirestoreError && e.code === 'permission-denied') {
                errorEmitter.emit('permission-error', {
                    operation: 'list',
                    path: `tours`,
                    error: e,
                });
            } else {
                throw e;
            }
        }
    }
    return null;
}

export async function getTourById(id: string): Promise<Tour | null> {
    const tourDocRef = doc(firestore, "tours", id);
    try {
        const docSnap = await getDoc(tourDocRef);
        if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() } as Tour;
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

export async function saveTour(tour: Omit<Tour, 'id'>, id?: string) {
    if (id) {
        const tourDocRef = doc(firestore, "tours", id);
        await updateDoc(tourDocRef, tour);
    } else {
        await addDoc(collection(firestore, "tours"), tour);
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
