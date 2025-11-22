
import * as admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

function getAdminApp(): admin.app.App {
  if (getApps().length) {
    return admin.app();
  }

  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (serviceAccountKey) {
    try {
      const serviceAccount = JSON.parse(serviceAccountKey);
      console.log('Initializing Firebase Admin with Service Account.');
      return admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } catch (error) {
      console.error("Error parsing service account key. Falling back to ADC.", error);
      // Fall through to ADC
    }
  }
  
  console.log('Initializing Firebase Admin with Application Default Credentials.');
  return admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
}

const adminApp = getAdminApp();
const adminFirestore = admin.firestore(adminApp);
const adminAuth = admin.auth(adminApp);

export { adminApp, adminFirestore, adminAuth };
