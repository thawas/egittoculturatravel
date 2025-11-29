
'use server';

// This file is being deprecated as server-side admin actions in this environment are unreliable.
// The functions are being kept to prevent breaking imports, but they will not work as intended.

import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

let initError: Error | null = null;
let adminApp: admin.App | null = null;

function initializeAdminApp() {
    if (getApps().length > 0) {
        adminApp = getApp();
        return;
    }
    try {
        // This will only work if the GOOGLE_APPLICATION_CREDENTIALS env var is set
        // in the server environment, which is not guaranteed.
        adminApp = initializeApp({
            credential: admin.credential.applicationDefault(),
            storageBucket: firebaseConfig.storageBucket,
        });
    } catch (e) {
        initError = new Error(`Firebase Admin SDK failed to initialize: ${(e as Error).message}`);
        console.error(initError);
    }
}

initializeAdminApp();

export const getAdminServices = async () => {
    if (initError || !adminApp) {
        console.error("getAdminServices called but initialization failed or app is null.", initError);
        throw new Error('Firebase Admin SDK failed to initialize');
    }
    
    return {
        adminDb: getFirestore(adminApp),
        adminAuth: getAuth(adminApp),
        adminStorage: getStorage(adminApp),
    };
};

    