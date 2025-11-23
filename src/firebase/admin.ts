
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

  // If the apps are already initialized (e.g. by another module), return the default app.
  if (getApps().length > 0) {
      const app = admin.app();
      globalThis.__firebase_admin_app__ = app;
      return app;
  }
  
  // Use Application Default Credentials. This is the recommended way in Google Cloud environments.
  const app = initializeApp({
    credential: admin.credential.applicationDefault(),
  });
  
  globalThis.__firebase_admin_app__ = app;

  return app;
}

const adminApp = getAdminApp();
const adminFirestore = getFirestore(adminApp);
const adminAuth = getAuth(adminApp);

export { adminApp, adminFirestore, adminAuth };
