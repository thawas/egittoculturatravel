
import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';
import { GoogleAuth } from 'google-auth-library';

let app: admin.app.App;

async function initializeAdmin() {
  if (admin.apps.length) {
    return admin.app();
  }

  try {
    const auth = new GoogleAuth({
      scopes: [
        'https://www.googleapis.com/auth/cloud-platform',
        'https://www.googleapis.com/auth/datastore',
        'https://www.googleapis.com/auth/devstorage.full_control',
        'https://www.googleapis.com/auth/firebase',
        'https://www.googleapis.com/auth/identitytoolkit',
        'https://www.googleapis.com/auth/userinfo.email',
      ],
    });

    const credentials = await auth.getApplicationDefault();
    const projectId = await auth.getProjectId();

    app = admin.initializeApp({
      credential: {
        getAccessToken: () => credentials.getAccessToken(),
      },
      projectId: projectId,
      storageBucket: firebaseConfig.storageBucket,
    });
    
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error) {
    console.error('Firebase admin initialization error:', error);
    // Throwing the error is important to stop execution if init fails
    throw new Error('Failed to initialize Firebase Admin SDK.');
  }
  return app;
}

// Immediately call the async function and handle the promise.
// We will await this promise before exporting the services.
const adminAppPromise = initializeAdmin();

// Export a function that returns the initialized services.
// This ensures that any module importing these services will wait for the initialization to complete.
const getAdminServices = async () => {
    await adminAppPromise;
    return {
        adminDb: admin.firestore(),
        adminAuth: admin.auth(),
        adminStorage: admin.storage(),
    };
};

// We can export the promise itself if other parts of the app need to wait on it.
export { adminAppPromise, getAdminServices };

// For direct use in other server modules, you can export proxied objects
// that will be available after the promise resolves.
// Note: Direct export like this can be tricky with module loading timing.
// Using getAdminServices() is safer.
let adminDb: admin.firestore.Firestore;
let adminAuth: admin.auth.Auth;
let adminStorage: admin.storage.Storage;

adminAppPromise.then(() => {
    adminDb = admin.firestore();
    adminAuth = admin.auth();
    adminStorage = admin.storage();
}).catch(() => {
    // Prevent unhandled promise rejection
});

export { adminDb, adminAuth, adminStorage };
