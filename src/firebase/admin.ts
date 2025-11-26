
import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';

let adminApp: admin.app.App;

// Ensure the app is initialized only once
if (!admin.apps.length) {
  try {
    // Initialize the app with application default credentials
    // and the storage bucket from your client-side config.
    adminApp = admin.initializeApp({
        storageBucket: firebaseConfig.storageBucket,
    });
  } catch (e) {
    console.error('Firebase admin initialization error', e);
    // Throw an error to make it clear that initialization failed.
    throw new Error('Failed to initialize Firebase Admin SDK.');
  }
} else {
    adminApp = admin.app();
}

const adminDb = admin.firestore();
const adminAuth = admin.auth();
const adminStorage = admin.storage();

const getAdminServices = async () => {
    return {
        adminDb,
        adminAuth,
        adminStorage,
    };
};

export { getAdminServices };
