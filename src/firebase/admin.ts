
'use server';

import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

let adminApp: admin.app.App;
let adminDb: admin.firestore.Firestore;
let adminAuth: admin.auth.Auth;
let adminStorage: admin.storage.Storage;
let initError: Error | null = null;

function initializeAdminApp() {
    try {
        if (getApps().length) {
            adminApp = getApp();
        } else {
            const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
            if (serviceAccountJson) {
                const serviceAccount = JSON.parse(serviceAccountJson);
                adminApp = initializeApp({
                    credential: admin.credential.cert(serviceAccount),
                    storageBucket: firebaseConfig.storageBucket,
                });
            } else {
                 adminApp = initializeApp({
                    credential: admin.credential.applicationDefault(),
                    storageBucket: firebaseConfig.storageBucket,
                });
            }
        }
        adminDb = getFirestore(adminApp);
        adminAuth = getAuth(adminApp);
        adminStorage = getStorage(adminApp);
    } catch (e: any) {
        console.error('CRITICAL: Firebase admin initialization failed.', e.message);
        // Set a specific, checkable error message
        initError = new Error(
            'Firebase Admin SDK failed to initialize. ' +
            'This is likely due to missing or invalid server credentials. ' +
            'Ensure the FIREBASE_SERVICE_ACCOUNT_JSON environment variable is correctly set for your deployment environment.'
        );
    }
}

// Call initialization
initializeAdminApp();

export const getAdminServices = async () => {
    if (initError) {
        throw initError;
    }
    return {
        adminDb,
        adminAuth,
        adminStorage,
    };
};

    