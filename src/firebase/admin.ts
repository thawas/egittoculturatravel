
import * as admin from 'firebase-admin';
import { App, getApps, initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// This is the robust way to ensure the Admin SDK is initialized only once in a serverless environment.
// We cache the app instance on `globalThis` to prevent re-initialization on hot reloads.
declare global {
  // eslint-disable-next-line no-var
  var __firebase_admin_app__: App | undefined;
}

function getAdminApp(): App {
  if (globalThis.__firebase_admin_app__) {
    return globalThis.__firebase_admin_app__;
  }

  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  let credential;

  if (serviceAccountKey) {
    try {
      const serviceAccount = JSON.parse(serviceAccountKey);
      credential = cert(serviceAccount);
    } catch (error) {
      console.error(
        'Error parsing service account key. Falling back to Application Default Credentials.',
        error
      );
      credential = admin.credential.applicationDefault();
    }
  } else {
    console.log("Service account key not found, using Application Default Credentials.");
    credential = admin.credential.applicationDefault();
  }

  // If the apps are already initialized (e.g. by another module), return the default app.
  // This is a fallback, the globalThis check should be the primary one.
  if (getApps().length > 0) {
      const app = admin.app();
      globalThis.__firebase_admin_app__ = app;
      return app;
  }
  
  const app = initializeApp({ credential });
  
  globalThis.__firebase_admin_app__ = app;

  return app;
}

const adminApp = getAdminApp();
const adminFirestore = getFirestore(adminApp);
const adminAuth = getAuth(adminApp);

export { adminApp, adminFirestore, adminAuth };
