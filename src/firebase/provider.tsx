'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { initializeFirebase, getSdks } from '@/firebase';
import { Auth, getAuth, onAuthStateChanged } from 'firebase/auth';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';

interface FirebaseContextValue {
  firebaseApp: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
  user: any;
  loading: boolean;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  firebaseApp: null,
  auth: null,
  firestore: null,
  user: null,
  loading: true,
});

export const useFirebase = () => useContext(FirebaseContext);

interface FirebaseProviderProps {
  children: React.ReactNode;
}

export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({ children }) => {
  const [firebaseInstance, setFirebaseInstance] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { firebaseApp, auth, firestore } = initializeFirebase();
    setFirebaseInstance({ firebaseApp, auth, firestore });

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    firebaseApp: firebaseInstance?.firebaseApp || null,
    auth: firebaseInstance?.auth || null,
    firestore: firebaseInstance?.firestore || null,
    user,
    loading,
  };

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
};
