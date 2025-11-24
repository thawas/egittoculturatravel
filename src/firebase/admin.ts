
import * as admin from 'firebase-admin';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

function getFirebaseAdminApp() {
  if (admin.apps.length > 0) {
    return admin.apps[0] as admin.app.App;
  }
  
  const app = admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });

  return app;
}

function getAdminFirestore(): Firestore {
    const app = getFirebaseAdminApp();
    return getFirestore(app);
}

function getAdminAuth(): Auth {
    const app = getFirebaseAdminApp();
    return getAuth(app);
}

const adminDb = getAdminFirestore();
const adminAuth = getAdminAuth();


export { adminDb, adminAuth };
