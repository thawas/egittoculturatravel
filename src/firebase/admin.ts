
import * as admin from 'firebase-admin';

let app: admin.app.App;

function initializeFirebaseAdmin() {
  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (admin.apps.length > 0) {
    app = admin.apps[0]!;
    return app;
  }
  
  // If service account key is provided, use it.
  if (serviceAccountKey) {
    try {
        const serviceAccount = JSON.parse(serviceAccountKey);
        app = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
        return app;
    } catch (e) {
        console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY. Initializing with default credentials.", e);
    }
  }

  // Otherwise, try to use Application Default Credentials.
  // This works in Google Cloud environments (like Cloud Run, App Engine).
  console.log("FIREBASE_SERVICE_ACCOUNT_KEY not found. Attempting to initialize with Application Default Credentials.");
  app = admin.initializeApp();
  return app;
}

// Initialize on first import.
app = initializeFirebaseAdmin();

const firestore = admin.firestore();
const auth = admin.auth();

export { app as adminApp, firestore as adminFirestore, auth as adminAuth };
