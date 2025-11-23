
import * as admin from 'firebase-admin';
import { App, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

let adminApp: App;

function getAdminApp(): App {
  if (getApps().length > 0) {
    return admin.app();
  }
  
  adminApp = initializeApp({
    credential: admin.credential.applicationDefault(),
  });
  
  return adminApp;
}

function getAdminFirestore(): Firestore {
    if (!adminApp) getAdminApp();
    return getFirestore(adminApp);
}

function getAdminAuth(): Auth {
    if (!adminApp) getAdminApp();
    return getAuth(adminApp);
}


export { getAdminApp, getAdminFirestore, getAdminAuth };
