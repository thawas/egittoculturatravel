
import * as admin from 'firebase-admin';

// This is a global cache for the Firebase admin app instance.
// It prevents re-initializing the app on every server-side function call in a serverless environment.
if (!admin.apps.length) {
  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  try {
    if (serviceAccountKey) {
      const serviceAccount = JSON.parse(serviceAccountKey);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } else {
      // Fallback to Application Default Credentials
      admin.initializeApp();
    }
  } catch (e) {
      console.error("Firebase Admin SDK initialization failed:", e);
      // If parsing fails, try to initialize with default credentials as a last resort.
      if (!admin.apps.length) {
          admin.initializeApp();
      }
  }
}


const adminApp = admin.app();
const adminFirestore = admin.firestore(adminApp);
const adminAuth = admin.auth(adminApp);

export { adminApp, adminFirestore, adminAuth };
