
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
        const app = initializeApp({
            credential: admin.credential.applicationDefault(),
            storageBucket: firebaseConfig.storageBucket,
        });
        console.log("Firebase Admin SDK initialized successfully.");
        return app;
    } catch (e) {
        console.error('Firebase admin initialization error', e);
        throw new Error('Failed to initialize Firebase Admin SDK. Check server logs for details.');
    }
}

const adminApp = initializeAdminApp();

const adminDb = getFirestore(adminApp);
const adminAuth = getAuth(adminApp);
const adminStorage = getStorage(adminApp);

const getAdminServices = async () => {
    return {
        adminDb,
        adminAuth,
        adminStorage,
    };
};

export { getAdminServices, adminStorage };
