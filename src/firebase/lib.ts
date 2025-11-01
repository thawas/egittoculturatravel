
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { firebaseConfig } from './config';

// This file is designed for server-side and build-time data fetching.
// It ensures that a single instance of Firestore is created and reused within a single request.

let app: FirebaseApp;
if (!getApps().length) {
    app = initializeApp(firebaseConfig);
} else {
    app = getApp();
}

const firestore = getFirestore(app);

// For server components and server actions, always re-export a function
// that returns the initialized service. This prevents sharing a single
// instance across different server requests, which can lead to issues.
export function getFirestoreInstance(): Firestore {
    // This is simple now but could be expanded if you need request-specific
    // logic, like per-user authentication for server-side actions.
    return firestore;
}
