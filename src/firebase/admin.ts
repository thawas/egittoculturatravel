
import * as admin from 'firebase-admin';
import { GoogleAuth } from 'google-auth-library';

// This is the correct way to initialize the Firebase Admin SDK in a Next.js server environment.
// It ensures that the SDK is initialized only once, preventing errors and performance issues.

async function initializeAdmin() {
  if (admin.apps.length > 0) {
    return;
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

    const credential = await auth.getCredential();
    const projectId = await auth.getProjectId();
    
    admin.initializeApp({
      credential: {
        getAccessToken: () => auth.getAccessToken(),
      },
      projectId,
      storageBucket: `${projectId}.appspot.com`,
    });

    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

// We need to await the initialization before we can export the services.
// This is a top-level await, which is supported in modern Node.js modules.
await initializeAdmin();

const adminDb = admin.firestore();
const adminAuth = admin.auth();
const adminStorage = admin.storage();

export { adminDb, adminAuth, adminStorage };
