// IMPORTANT: This file should only be used by server-side code, never in client components.
import * as admin from 'firebase-admin';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { firebaseConfig } from './config';


function initializeAdminApp(): admin.App {
  if (getApps().length > 0) {
    return getApp();
  }

  // This relies on the GOOGLE_APPLICATION_CREDENTIALS environment variable being set.
  const credential = admin.credential.applicationDefault();

  return initializeApp({
    credential,
    storageBucket: firebaseConfig.storageBucket,
  });
}

const adminApp = initializeAdminApp();

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);
const adminStorage = getStorage(adminApp);

export { adminApp, adminAuth, adminDb, adminStorage, getAdminServices };

// A getter function to be used in server components/actions that might need lazy initialization
const getAdminServices = () => {
    // The app is already initialized, so we just return the services.
    // This function signature is kept for compatibility with any previous usage.
    return {
        adminDb,
        adminAuth,
        adminStorage,
    };
};
