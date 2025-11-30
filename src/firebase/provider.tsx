
'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { Auth, onAuthStateChanged, User } from 'firebase/auth';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';
import { initializeFirebase } from '.'; // Import the single initializer
import FirebaseErrorListener from '@/components/FirebaseErrorListener';

interface FirebaseContextValue {
  app: FirebaseApp | null;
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
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Use useMemo to ensure Firebase services are initialized only once per provider instance
  const firebaseServices = useMemo(() => initializeFirebase(), []);

  useEffect(() => {
    const { auth } = firebaseServices;
    // onAuthStateChanged returns an unsubscribe function
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    // Clean up subscription on unmount
    return () => unsubscribe();
  }, [firebaseServices]);

  // Use useMemo to prevent the context value object from being recreated on every render
  const value = useMemo(() => ({
    app: firebaseServices.app,
    auth: firebaseServices.auth,
    firestore: firebaseServices.firestore,
    user,
    loading,
  }), [user, loading, firebaseServices]);

  return (
    <FirebaseContext.Provider value={value}>
        <FirebaseErrorListener />
        {children}
    </FirebaseContext.Provider>
  );
};
