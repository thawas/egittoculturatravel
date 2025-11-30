
// src/firebase/client.ts
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { firebaseConfig } from './config';
import { initializeFirebase } from '.';

const { app, auth, firestore, storage } = initializeFirebase();

// Export the initialized services
export { app, auth, firestore, storage };
