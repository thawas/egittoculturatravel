
import * as admin from 'firebase-admin';

// This is a robust way to initialize the Firebase Admin SDK in a serverless environment
// like Next.js. It ensures that we only initialize the app once.

// Define a type for our cached global variable to avoid TypeScript errors.
interface FirebaseAdminGlobal {
  app: admin.app.App | null;
}

// Extend the NodeJS.Global interface to declare our custom global variable.
declare const global: typeof globalThis & {
  __firebaseAdminApp__: FirebaseAdminGlobal
}

function initializeFirebaseAdmin(): admin.app.App {
  // If an app is already initialized and cached, return it.
  if (global.__firebaseAdminApp__ && global.__firebaseAdminApp__.app) {
    return global.__firebaseAdminApp__.app;
  }

  // If there are already initialized apps, use the default one.
  // This can happen in some hot-reloading scenarios.
  if (admin.apps.length > 0) {
    const app = admin.app();
    global.__firebaseAdminApp__ = { app };
    return app;
  }

  try {
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (serviceAccountKey) {
      // Initialize with a service account key from environment variables.
      admin.initializeApp({
        credential: admin.credential.cert(JSON.parse(serviceAccountKey)),
      });
    } else {
      // Fallback to Application Default Credentials if the key isn't set.
      // This is useful for local development with `gcloud auth application-default login`
      // or in managed Google Cloud environments.
      console.log('Initializing Firebase Admin with Application Default Credentials.');
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
    }
  } catch (e: any) {
    // If initialization fails but an app already exists (e.g., in a complex hot-reload),
    // we just ignore the specific "duplicate-app" error.
    if (e.code !== 'app/duplicate-app') {
      console.error('Firebase admin initialization error:', e);
    }
  }

  // Cache the initialized app in the global object.
  const app = admin.app();
  global.__firebaseAdminApp__ = { app };

  return app;
}

// Initialize and export the Firebase services.
const adminApp = initializeFirebaseAdmin();
const adminFirestore = admin.firestore(adminApp);
const adminAuth = admin.auth(adminApp);

export { adminApp, adminFirestore, adminAuth };
