
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

// This function is the single source of truth for the Firebase Admin SDK instance.
// It ensures that the app is initialized only once (Singleton Pattern).
function getFirebaseAdmin() {
  if (getApps().length > 0) {
    return admin.app();
  }

  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!serviceAccountKey) {
    throw new Error(
      'FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set.'
    );
  }

  try {
    const serviceAccount = JSON.parse(serviceAccountKey);
    return admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  } catch (e: any) {
    console.error('Error parsing FIREBASE_SERVICE_ACCOUNT_KEY:', e.message);
    throw new Error('Could not initialize Firebase Admin SDK.');
  }
}

// Export a function to get the auth instance, which ensures the app is initialized.
function getAuth() {
    return getFirebaseAdmin().auth();
}

export { getFirebaseAdmin, getAuth };
