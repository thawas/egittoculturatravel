
import * as admin from 'firebase-admin';

function initializeFirebaseAdmin() {
    if (admin.apps.length > 0) {
        return admin.app();
    }

    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    
    try {
        if (serviceAccountKey) {
            const serviceAccount = JSON.parse(serviceAccountKey);
            return admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
            });
        } else {
            console.log("Initializing Firebase Admin with Application Default Credentials.");
            return admin.initializeApp();
        }
    } catch (e) {
        console.error("Firebase Admin SDK initialization failed:", e);
        // If parsing fails or any other error occurs, try to initialize with default credentials as a last resort.
        if (admin.apps.length === 0) {
             console.log("Attempting fallback initialization for Firebase Admin.");
             return admin.initializeApp();
        }
        return admin.app();
    }
}

const adminApp = initializeFirebaseAdmin();
const adminFirestore = admin.firestore(adminApp);
const adminAuth = admin.auth(adminApp);

export { adminApp, adminFirestore, adminAuth };
