
'use server';

import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

function initializeAdminApp() {
    if (getApps().length > 0) {
        return getApp();
    }

    try {
        // First, try to get credentials from environment variable
        const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
        if (serviceAccountJson) {
             const serviceAccount = JSON.parse(serviceAccountJson);
             console.log("Initializing Firebase Admin SDK with service account from environment variable.");
             const app = initializeApp({
                credential: admin.credential.cert(serviceAccount),
                storageBucket: firebaseConfig.storageBucket,
             });
             return app;
        }

        // Fallback to application default credentials if env var is not set
        console.log("Initializing Firebase Admin SDK with application default credentials.");
        const app = initializeApp({
            credential: admin.credential.applicationDefault(),
            storageBucket: firebaseConfig.storageBucket,
        });
        return app;

    } catch (e) {
        console.error('Firebase admin initialization error', e);
        // Provide a more helpful error message for the user.
        if ((e as Error).message.includes('Could not refresh access token')) {
            throw new Error('Failed to initialize Firebase Admin SDK: The server could not authenticate with Google services. This often happens during the build process. Ensure your FIREBASE_SERVICE_ACCOUNT_JSON environment variable is set correctly.');
        }
        throw new Error('Failed to initialize Firebase Admin SDK. Check server logs for details.');
    }
}

const adminApp = initializeAdminApp();

const adminDb = getFirestore(adminApp);
const adminAuth = getAuth(adminApp);
const adminStorage = getStorage(adminApp);

export const getAdminServices = async () => {
    return {
        adminDb,
        adminAuth,
        adminStorage,
    };
};
