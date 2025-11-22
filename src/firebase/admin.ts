
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  try {
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (serviceAccountKey) {
      admin.initializeApp({
        credential: admin.credential.cert(JSON.parse(serviceAccountKey)),
      });
    } else {
      // Fallback for environments where the key isn't set (like local dev with gcloud auth)
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
    }
  } catch (e) {
    console.error('Firebase admin initialization error', e);
  }
}

export const adminApp = admin.app();
export const adminFirestore = admin.firestore();
export const adminAuth = admin.auth();
