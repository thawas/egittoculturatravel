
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
  // If the app is already initialized in the global cache, return it.
  if (global.__firebaseAdminApp__ && global.__firebaseAdminApp__.app) {
    return global.__firebaseAdminApp__.app;
  }

  try {
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (serviceAccountKey) {
      // Initialize with service account key from environment variable
      admin.initializeApp({
        credential: admin.credential.cert(JSON.parse(serviceAccountKey)),
      });
    } else {
      // Fallback for environments where the key isn't set (like local dev with gcloud auth)
      // This will use Application Default Credentials.
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
    }
  } catch (e: any) {
    // If initialization fails but an app already exists (e.g., in a hot-reload scenario),
    // we just ignore the error. Otherwise, we log it.
    if (e.code !== 'app/duplicate-app') {
      console.error('Firebase admin initialization error', e.stack);
    }
  }

  // Cache the initialized app in the global object.
  global.__firebaseAdminApp__ = {
    app: admin.app(),
  };

  return admin.app();
}

// Initialize and export the Firebase services.
const adminApp = initializeFirebaseAdmin();
const adminFirestore = admin.firestore(adminApp);
const adminAuth = admin.auth(adminApp);

export { adminApp, adminFirestore, adminAuth };
