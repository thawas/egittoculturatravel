
import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';

// This is the correct way to initialize the Firebase Admin SDK in a Next.js server environment.
// It ensures that the SDK is initialized only once, preventing errors and performance issues.

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      projectId: firebaseConfig.projectId,
      storageBucket: `${firebaseConfig.projectId}.appspot.com`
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
