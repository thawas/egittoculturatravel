
import * as admin from 'firebase-admin';

// This ensures we only initialize the app once, which is the correct pattern.
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
}

const adminDb = admin.firestore();
const adminAuth = admin.auth();

export { adminDb, adminAuth };
