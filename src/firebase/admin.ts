
import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';

// A function to get the initialized admin app
const getAdminApp = () => {
  // If the app is already initialized, return it
  if (admin.apps.length > 0 && admin.apps[0]) {
    return admin.apps[0];
  }

  // If not initialized, create a new credential object.
  // The GOOGLE_APPLICATION_CREDENTIALS environment variable will be used
  // automatically by the library.
  const credential = admin.credential.applicationDefault();

  // Initialize the app with the credentials and other config
  return admin.initializeApp({
    credential,
    storageBucket: firebaseConfig.storageBucket,
  });
};

// A promise that resolves with the initialized app
const adminAppPromise: Promise<admin.app.App> = new Promise((resolve) => {
    // We call getAdminApp to ensure it's initialized only once.
    resolve(getAdminApp());
});

// A function to get all the admin services you might need
const getAdminServices = async () => {
    // This ensures we wait for the app to be initialized before trying to use the services
    const app = await adminAppPromise;
    return {
        adminDb: app.firestore(),
        adminAuth: app.auth(),
        adminStorage: app.storage(),
    };
};

export { adminAppPromise, getAdminServices };
