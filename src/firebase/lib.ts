
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { firebaseConfig } from './config';

// This file is designed for server-side and build-time data fetching.
// It ensures that a single instance of Firestore is created and reused.

let firestoreInstance: Firestore;

export function getFirestoreInstance(): Firestore {
    if (firestoreInstance) {
        return firestoreInstance;
    }

    let app: FirebaseApp;
    if (!getApps().length) {
        app = initializeApp(firebaseConfig);
    } else {
        app = getApp();
    }
    
    firestoreInstance = getFirestore(app);
    return firestoreInstance;
}

// For client-side usage, initialization is handled in providers.
// We export these for convenience, but they will be initialized in client-provider.
let app: FirebaseApp;
let firestore: Firestore;

if (typeof window !== 'undefined') {
    if (!getApps().length) {
        app = initializeApp(firebaseConfig);
    } else {
        app = getApp();
    }
    firestore = getFirestore(app);
}

// @ts-ignore
export { app, firestore };
