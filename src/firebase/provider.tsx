
'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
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

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

export const useFirebase = () => {
    const context = useContext(FirebaseContext);
    if (!context) {
        throw new Error('useFirebase must be used within a FirebaseProvider');
    }
    return context;
};

interface FirebaseProviderProps {
  children: React.ReactNode;
}

export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({ children }) => {
  console.log('FirebaseProvider: Rendering.');

  const [firebaseInstance, setFirebaseInstance] = useState<{
      firebaseApp: FirebaseApp;
      auth: Auth;
      firestore: Firestore;
  } | null>(null);
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('FirebaseProvider: useEffect for initialization is running.');
    const instance = initializeFirebase();
    console.log('FirebaseProvider: Firebase initialized.', { hasAuth: !!instance.auth });
    setFirebaseInstance(instance);

    const unsubscribe = onAuthStateChanged(instance.auth, (user) => {
      console.log('FirebaseProvider: onAuthStateChanged triggered. User:', user ? user.uid : 'null');
      setUser(user);
      setLoading(false);
      console.log('FirebaseProvider: Auth state confirmed. Loading set to false.');
    });

    return () => {
        console.log('FirebaseProvider: Cleaning up auth subscription.');
        unsubscribe();
    }
  }, []);

  const value = useMemo(() => ({
    firebaseApp: firebaseInstance?.firebaseApp || null,
    auth: firebaseInstance?.auth || null,
    firestore: firebaseInstance?.firestore || null,
    user,
    loading,
  }), [firebaseInstance, user, loading]);

  console.log('FirebaseProvider: Value provided to context:', { loading: value.loading, user: value.user?.uid, authReady: !!value.auth });

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
};
