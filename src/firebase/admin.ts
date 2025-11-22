
import * as admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

// This is a global cache for the Firebase Admin SDK app instance.
// Using a global variable that is not re-exported ensures that we only initialize 
// the app once per server instance in a serverless environment.

const initializeFirebaseAdmin = (): admin.app.App => {
  // If an app is already initialized, return it.
  if (getApps().length) {
    return getApps()[0]!;
  }

  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (serviceAccountKey) {
    // Initialize with a service account key from environment variables for production.
    const serviceAccount = JSON.parse(serviceAccountKey);
    return admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  } else {
    // Fallback to Application Default Credentials for local development.
    console.log('Initializing Firebase Admin with Application Default Credentials.');
    return admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  }
};

// Initialize and export the Firebase services.
const app = initializeFirebaseAdmin();
const adminFirestore = admin.firestore(app);
const adminAuth = admin.auth(app);

export { app as adminApp, adminFirestore, adminAuth };
