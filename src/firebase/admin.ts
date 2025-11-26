
import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';

// Ensure the app is initialized only once
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      // The credential is automatically discovered by the environment.
      credential: admin.credential.applicationDefault(),
      // The storage bucket must be explicitly provided.
      storageBucket: firebaseConfig.storageBucket,
    });
  } catch (e) {
    console.error('Firebase admin initialization error', e);
  }
}

const adminDb = admin.firestore();
const adminAuth = admin.auth();
const adminStorage = admin.storage();

const getAdminServices = async () => {
    // The services are already initialized above, so we can just return them.
    // This async function is kept for compatibility with existing code.
    return {
        adminDb,
        adminAuth,
        adminStorage,
    };
};

export { getAdminServices };
