
import * as admin from 'firebase-admin';

let app: admin.app.App;

try {
  // Check if the app is already initialized
  if (admin.apps.length > 0) {
    app = admin.app();
  } else {
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    let credential;

    if (serviceAccountKey) {
      try {
        const serviceAccount = JSON.parse(serviceAccountKey);
        credential = admin.credential.cert(serviceAccount);
      } catch (e) {
        console.error("FATAL: Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY. Using application default credentials as a fallback.", e);
        credential = admin.credential.applicationDefault();
      }
    } else {
      console.warn("WARNING: FIREBASE_SERVICE_ACCOUNT_KEY not set. Using application default credentials. This might fail if not in a properly configured Google Cloud environment.");
      credential = admin.credential.applicationDefault();
    }
    
    app = admin.initializeApp({ credential });
  }
} catch (error) {
    console.error("FATAL: Firebase Admin SDK initialization failed.", error);
    // We throw an error here to make it clear that the admin SDK is not available.
    // This will cause server-side operations to fail, but it provides a clear error message.
    throw new Error("Could not initialize Firebase Admin SDK. Server-side functionality will not work.");
}


const adminApp = app;
const adminFirestore = admin.firestore(adminApp);
const adminAuth = admin.auth(adminApp);

export { adminApp, adminFirestore, adminAuth };
