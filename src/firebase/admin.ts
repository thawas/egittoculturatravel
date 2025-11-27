
'use server';

// This file is being deprecated as server-side admin actions in this environment are unreliable.
// The functions are being kept to prevent breaking imports, but they will not work as intended.

import * as admin from 'firebase-admin';
import { firebaseConfig } from './config';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

let initError: Error | null = new Error(
    'Firebase Admin SDK initialization is disabled in this environment. ' +
    'Server-side admin actions are not available.'
);

// Prevent initialization
function initializeAdminApp() {
    // Do nothing.
}

initializeAdminApp();

export const getAdminServices = async () => {
    if (initError) {
        throw initError;
    }
    // This part will not be reached
    return {} as any;
};
