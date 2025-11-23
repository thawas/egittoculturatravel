
import * as admin from 'firebase-admin';
import { App, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// This is the robust way to ensure the Admin SDK is initialized only once.
function getAdminApp(): App {
  if (getApps().length > 0) {
    return admin.app();
  }
  
  // Use Application Default Credentials. This is the recommended way in Google Cloud environments.
  const app = initializeApp({
    credential: admin.credential.applicationDefault(),
  });
  
  return app;
}

const adminApp = getAdminApp();
const adminFirestore = getFirestore(adminApp);
const adminAuth = getAuth(adminApp);

export { adminApp, adminFirestore, adminAuth };
