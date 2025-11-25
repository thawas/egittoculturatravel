
import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';

if (!admin.apps.length) {
  try {
    // When deployed, this will use the service account associated with the instance.
    // For local development, you need to have the service account key file set via GOOGLE_APPLICATION_CREDENTIALS.
    admin.initializeApp({
        storageBucket: firebaseConfig.storageBucket,
    });
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

const adminDb = admin.firestore();
const adminAuth = admin.auth();
const adminStorage = admin.storage();

export { adminDb, adminAuth, adminStorage };
