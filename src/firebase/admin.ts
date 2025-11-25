
import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';

if (!admin.apps.length) {
  try {
    // When deployed, this will use the service account associated with the instance.
    // For local development, you need to have the service account key file set via GOOGLE_APPLICATION_CREDENTIALS.
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      storageBucket: `${firebaseConfig.projectId}.appspot.com`,
    });
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error) {
    console.error('Firebase admin initialization error', error);
    // We don't throw here to avoid crashing the server on startup.
    // Errors will be caught where the admin services are used.
  }
}


const adminDb = admin.firestore();
const adminAuth = admin.auth();
const adminStorage = admin.storage();

export { adminDb, adminAuth, adminStorage };
