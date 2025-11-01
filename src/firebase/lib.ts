
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { firebaseConfig } from './config';

// This file is designed for server-side and build-time data fetching.
// It ensures that a new instance is created for each server-side request if needed.

let app: FirebaseApp;
let auth: Auth;
let firestore: Firestore;

if (typeof window === 'undefined') {
    // Server-side initialization
    if (!getApps().length) {
        app = initializeApp(firebaseConfig);
    } else {
        app = getApp();
    }
    firestore = getFirestore(app);
    auth = getAuth(app);
} else {
    // Client-side initialization (handled by the provider)
    // We can still export them but they will be initialized in the client-provider
    if (!getApps().length) {
        app = initializeApp(firebaseConfig);
    } else {
        app = getApp();
    }
    firestore = getFirestore(app);
    auth = getAuth(app);
}

export { app, firestore, auth };

    