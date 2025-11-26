
'use server';

import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';

// Ensure the app is initialized only once
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      storageBucket: firebaseConfig.storageBucket,
    });
    console.log("Firebase Admin SDK initialized successfully.");
  } catch (e) {
    console.error('Firebase admin initialization error', e);
    // Throw an error to make it clear that initialization failed.
    throw new Error('Failed to initialize Firebase Admin SDK. Check server logs for details.');
  }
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
