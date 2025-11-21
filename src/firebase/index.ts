
'use client';

// This file is a barrel file for client-side Firebase SDKs.
// It's safe to import this in client components.
import { app, auth, firestore } from './client';
import { useFirebase } from './provider';

export { app, auth, firestore, useFirebase };
