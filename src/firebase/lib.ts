
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { firebaseConfig } from './config';

// This file is designed for server-side and build-time data fetching.
// It ensures that a new instance is created for each server-side request if needed.

let app: FirebaseApp;
let auth: Auth;
let firestore: Firestore;

function initializeServices() {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }
  firestore = getFirestore(app);
  auth = getAuth(app);
}

// Initialize services immediately
initializeServices();

export { app, firestore, auth };
