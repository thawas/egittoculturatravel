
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
    try {
      const serviceAccount = JSON.parse(serviceAccountKey);
      console.log('Initializing Firebase Admin with Service Account.');
      return admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } catch (error) {
        console.error("Error parsing service account key from environment variable. Falling back to Application Default Credentials.", error);
    }
  } 

  // Fallback to Application Default Credentials for local development if the service account key is not present or invalid.
  console.log('Initializing Firebase Admin with Application Default Credentials.');
  return admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
};

// Initialize and export the Firebase services.
const app = initializeFirebaseAdmin();
const adminFirestore = admin.firestore(app);
const adminAuth = admin.auth(app);

export { app as adminApp, adminFirestore, adminAuth };
