
import * as admin from 'firebase-admin';

// This is a global cache for the Firebase admin app instance.
// It prevents re-initializing the app on every server-side function call in a serverless environment.
let app: admin.app.App | null = null;

function initializeFirebaseAdmin(): admin.app.App {
  // If the app is already initialized, return the existing instance.
  if (app) {
    return app;
  }
  
  // If there are any apps already initialized (e.g., by another part of the system),
  // use the first one available. This is a robust way to handle multiple entry points.
  if (admin.apps.length > 0) {
    app = admin.apps[0]!;
    return app;
  }

  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (serviceAccountKey) {
    try {
      const serviceAccount = JSON.parse(serviceAccountKey);
      app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
      return app;
    } catch (e) {
      console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY. Falling back to default credentials.", e);
      // Fall through to initialize with default credentials if parsing fails
    }
  }

  // If no service account key is provided, or if parsing failed,
  // try to initialize with Application Default Credentials.
  // This works in Google Cloud environments (like Cloud Run, App Engine).
  console.log("Initializing Firebase Admin with Application Default Credentials.");
  app = admin.initializeApp();
  return app;
}

// Initialize on first import and export the initialized services.
const adminApp = initializeFirebaseAdmin();
const adminFirestore = admin.firestore(adminApp);
const adminAuth = admin.auth(adminApp);

export { adminApp, adminFirestore, adminAuth };
