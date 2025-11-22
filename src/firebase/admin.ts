
import * as admin from 'firebase-admin';

// This interface is a trick to augment the global object in a type-safe way.
interface GlobalWithFirebase extends NodeJS.Global {
  firebaseAdminApp?: admin.app.App;
}

const getFirebaseAdmin = (): admin.app.App => {
  const globalWithFirebase = global as GlobalWithFirebase;

  // If the app is already initialized in the global cache, return it.
  if (globalWithFirebase.firebaseAdminApp) {
    return globalWithFirebase.firebaseAdminApp;
  }

  // If admin.apps already has an app, it means it was initialized elsewhere
  // (e.g., by another part of the serverless function). Use it.
  if (admin.apps.length > 0) {
    globalWithFirebase.firebaseAdminApp = admin.app();
    return globalWithFirebase.firebaseAdminApp;
  }
  
  // Otherwise, initialize a new app.
  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  let credential;

  if (serviceAccountKey) {
    try {
      const serviceAccount = JSON.parse(serviceAccountKey);
      credential = admin.credential.cert(serviceAccount);
    } catch (e) {
      console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY:", e);
      // Fallback to default credentials if parsing fails
      credential = admin.credential.applicationDefault();
    }
  } else {
    console.log("Initializing Firebase Admin with Application Default Credentials.");
    credential = admin.credential.applicationDefault();
  }

  const app = admin.initializeApp({ credential });

  // Cache the newly initialized app in the global object.
  globalWithFirebase.firebaseAdminApp = app;
  return app;
};

const adminApp = getFirebaseAdmin();
const adminFirestore = adminApp.firestore();
const adminAuth = adminApp.auth();

export { adminApp, adminFirestore, adminAuth };
