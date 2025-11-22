
import * as admin from 'firebase-admin';

// This is a global cache for the Firebase Admin SDK app instance.
// Using a global variable ensures that we only initialize the app once
// per server instance in a serverless environment.
let adminApp: admin.app.App | undefined;

function initializeFirebaseAdmin(): admin.app.App {
  // If the app is already initialized, return the cached instance.
  if (adminApp) {
    return adminApp;
  }
  
  // If there are already initialized apps (e.g., due to hot-reloading),
  // use the first one available. This is a safeguard.
  if (admin.apps.length > 0) {
    adminApp = admin.apps[0]!;
    return adminApp;
  }

  try {
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    
    if (serviceAccountKey) {
      // Initialize with a service account key from environment variables.
      // This is the recommended approach for production environments.
      adminApp = admin.initializeApp({
        credential: admin.credential.cert(JSON.parse(serviceAccountKey)),
      });
    } else {
      // Fallback to Application Default Credentials if the key isn't set.
      // This is useful for local development with `gcloud auth application-default login`
      // or in managed Google Cloud environments like Cloud Workstations.
      console.log('Initializing Firebase Admin with Application Default Credentials.');
      adminApp = admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
    }
  } catch (e: any) {
    // If initialization fails but an app already exists (e.g., in a complex hot-reload scenario),
    // we can safely ignore the "duplicate-app" error and use the existing instance.
    if (e.code === 'app/duplicate-app' && admin.apps.length > 0) {
       console.warn('Firebase admin already initialized, reusing existing app.');
       adminApp = admin.apps[0]!;
    } else {
      // For any other error, log it as it might be a critical issue.
      console.error('Firebase admin initialization error:', e);
      // If we are in this state, it's likely nothing will work, but we re-throw to make it obvious.
      throw e;
    }
  }

  return adminApp!;
}

// Initialize and export the Firebase services.
const app = initializeFirebaseAdmin();
const adminFirestore = admin.firestore(app);
const adminAuth = admin.auth(app);

export { app as adminApp, adminFirestore, adminAuth };
