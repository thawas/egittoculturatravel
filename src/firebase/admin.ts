
import * as admin from 'firebase-admin';
import { App, getApps, initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// A robust singleton pattern for Firebase Admin SDK initialization in a serverless environment.

// Extend the NodeJS.Global interface to declare a cached admin app instance.
declare global {
  // eslint-disable-next-line no-var
  var __firebase_admin_app__: App | undefined;
}

function getAdminApp(): App {
  // If the app is already initialized and cached, return it.
  if (global.__firebase_admin_app__) {
    return global.__firebase_admin_app__;
  }

  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (serviceAccountKey) {
    try {
      // Attempt to initialize with a service account key if it exists.
      const serviceAccount = JSON.parse(serviceAccountKey);
      console.log('Initializing Firebase Admin with explicit Service Account.');
      const app = initializeApp({
        credential: cert(serviceAccount),
      });
      // Cache the initialized app.
      global.__firebase_admin_app__ = app;
      return app;
    } catch (error) {
      console.error(
        'Error parsing service account key. Falling back to Application Default Credentials.',
        error
      );
      // Fall through to ADC if parsing fails.
    }
  }

  // If no service account key is available, or if it failed, use Application Default Credentials.
  // This is the standard for environments like Cloud Run, Cloud Functions, etc.
  console.log(
    'Initializing Firebase Admin with Application Default Credentials.'
  );
  // Check if there are any existing apps, and use the default one if it exists.
  if (getApps().length > 0) {
    const defaultApp = admin.app();
    global.__firebase_admin_app__ = defaultApp;
    return defaultApp;
  }
  
  const app = initializeApp();

  // Cache the initialized app.
  global.__firebase_admin_app__ = app;
  return app;
}

const adminApp = getAdminApp();
const adminFirestore = getFirestore(adminApp);
const adminAuth = getAuth(adminApp);

export { adminApp, adminFirestore, adminAuth };
