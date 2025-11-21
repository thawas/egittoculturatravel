// This file is a barrel file for server-side Firebase Admin SDK.
// Do not import client-side modules here.
// For client-side firebase, see `firebase/client.ts`.

import admin from 'firebase-admin';

function initializeAdminApp() {
  if (admin.apps.length > 0) {
    return admin.app();
  }

  try {
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
      console.log("Initializing Firebase Admin SDK with Service Account.");
      return admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } else {
      console.log("Initializing Firebase Admin SDK with Application Default Credentials.");
      // This will work in many GCP environments, but may fail locally if `gcloud auth application-default login` has not been run.
      return admin.initializeApp();
    }
  } catch (e: any) {
    console.error("Firebase Admin SDK initialization failed:", e.message);
    // We throw here because the server-side logic depends on this.
    // If this fails, none of the data fetching will work.
    throw new Error(`Firebase Admin SDK could not be initialized. Error: ${e.message}`);
  }
}

// Export the initialized admin app.
export const adminApp = initializeAdminApp();
