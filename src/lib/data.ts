
import { initializeFirebase } from "@/firebase";
import { getFirestore, collection, getDocs, doc, getDoc, query, where, FirestoreError, DocumentData } from "firebase/firestore";
import { Tour, Post, Category, Settings, Localization } from "./definitions";
import { FirestorePermissionError, SecurityRuleContext } from "./errors";
import { errorEmitter } from "./errors";
import { Locale, i18n } from "@/i18n-config";

const { firestore } = initializeFirebase();

async function handleFirestoreError<T>(
  operation: Promise<T>,
  context: SecurityRuleContext
): Promise<T | undefined> {
  try {
    return await operation;
  } catch (e) {
    if (e instanceof FirestoreError && e.code === 'permission-denied') {
      const permissionError = new FirestorePermissionError(
        `Firestore permission denied for ${context.operation} on ${context.path}`,
        {
          cause: e,
          context: {
            ...context
          },
        }
      );
      errorEmitter.emit('permission-error', permissionError);
      return undefined;
    }
    // Re-throw other errors
    throw e;
  }
}

export async function getTours(lang: Locale = 'en'): Promise<Tour[]> {
  const toursCollection = collection(firestore, "tours");
  const operation = getDocs(toursCollection);
  const snapshot = await handleFirestoreError(operation, {
    operation: 'list',
    path: `tours`,
  });

  if (!snapshot) return [];
  
  return snapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Tour))
    .filter(tour => tour.title && tour.slug);
}

export async function getTourBySlug(slug: string, lang: Locale = 'en'): Promise<Tour | null> {
    const toursCollection = collection(firestore, "tours");
    
    // Create a query to find the tour with the matching slug in any language
    const allLangs = i18n.locales;
    const queries = allLangs.map(l => where(`slug.${l}`, '==', slug));

    const q = query(toursCollection, ...queries);
    
    const operation = getDocs(q);
    const snapshot = await handleFirestoreError(operation, {
        operation: 'list',
        path: `tours`,
    });

    if (!snapshot || snapshot.empty) {
        // Fallback to checking one by one if compound query fails or is not supported in all cases
        for (const l of allLangs) {
            const qLang = query(toursCollection, where(`slug.${l}`, '==', slug));
            const snapshotLang = await handleFirestoreError(getDocs(qLang), {
                operation: 'list',
                path: `tours`,
            });
            if (snapshotLang && !snapshotLang.empty) {
                const doc = snapshotLang.docs[0];
                return { id: doc.id, ...doc.data() } as Tour;
            }
        }
        return null;
    }

    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() } as Tour;
}
