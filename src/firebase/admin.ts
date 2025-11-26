
import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';

// Ensure the app is initialized only once
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      // The credential is automatically discovered by the environment.
      // No explicit credential management is needed in this environment.
      storageBucket: firebaseConfig.storageBucket,
    });
  } catch (e) {
    console.error('Firebase admin initialization error', e);
  }
}

const adminDb = admin.firestore();
const adminAuth = admin.auth();
const adminStorage = admin.storage();

// This async function is kept for compatibility with existing code.
const getAdminServices = async () => {
    return {
        adminDb,
        adminAuth,
        adminStorage,
    };
};

export { getAdminServices };
