
import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';

let app: admin.app.App;

async function initializeAdmin() {
  if (admin.apps.length) {
    return admin.app();
  }

  // The service account credentials will be automatically picked up 
  // by the environment in Firebase Studio / App Hosting.
  // We just need to provide the storage bucket for uploads to work.
  app = admin.initializeApp({
    storageBucket: firebaseConfig.storageBucket,
  });
    
  console.log('Firebase Admin SDK initialized successfully.');
  return app;
}

const adminAppPromise = initializeAdmin();

const getAdminServices = async () => {
    await adminAppPromise;
    return {
        adminDb: admin.firestore(),
        adminAuth: admin.auth(),
        adminStorage: admin.storage(),
    };
};

export { adminAppPromise, getAdminServices };
