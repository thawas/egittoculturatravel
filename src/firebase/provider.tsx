
'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { initializeFirebase } from '@/firebase';
import { Auth, onAuthStateChanged, User } from 'firebase/auth';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';

interface FirebaseContextValue {
  firebaseApp: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
  user: User | null;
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
  const [firebaseInstance, setFirebaseInstance] = useState<{
    firebaseApp: FirebaseApp;
    auth: Auth;
    firestore: Firestore;
  } | null>(null);
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize Firebase and get the instances
    const instance = initializeFirebase();
    setFirebaseInstance(instance);

    // Set up the authentication state listener
    const unsubscribe = onAuthStateChanged(instance.auth, (user) => {
      setUser(user);
      setLoading(false); // Auth state is now confirmed, stop loading
    });

    // Cleanup subscription on unmount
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
