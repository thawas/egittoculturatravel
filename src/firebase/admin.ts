
import * as admin from 'firebase-admin';

// This file is for server-side code only.

/**
 * Ensures that the Firebase Admin SDK is initialized only once.
 * This is a Singleton pattern to prevent re-initialization errors in a serverless environment.
 */
function initializeFirebaseAdmin() {
  if (admin.apps.length > 0) {
    return admin.app();
  }

  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (!serviceAccountKey) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set. This is required for server-side Firebase Admin operations.');
  }

  try {
    const serviceAccount = JSON.parse(serviceAccountKey);
    return admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  } catch (e) {
    console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY. Ensure it is a valid JSON string.', e);
    throw new Error('Could not initialize Firebase Admin SDK. Check the service account key.');
  }
}

// Initialize the app and export the necessary services.
const adminApp = initializeFirebaseAdmin();
const adminAuth = admin.auth(adminApp);
const adminFirestore = admin.firestore(adminApp);

export { adminApp, adminAuth, adminFirestore };
