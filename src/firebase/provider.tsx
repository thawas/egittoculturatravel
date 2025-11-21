
'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { initializeFirebase } from '@/firebase';
import { Auth, onAuthStateChanged, User } from 'firebase/auth';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';

interface FirebaseContextValue {
  firebaseApp: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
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
  // Initialize Firebase immediately and memoize it. This runs only once.
  const firebaseInstance = useMemo(() => initializeFirebase(), []);
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Auth state listener is the only thing that needs to be in an effect.
    const unsubscribe = onAuthStateChanged(firebaseInstance.auth, (user) => {
      setUser(user);
      setLoading(false); // Auth state is now confirmed, stop loading
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [firebaseInstance.auth]);

  const value = {
    firebaseApp: firebaseInstance.firebaseApp,
    auth: firebaseInstance.auth,
    firestore: firebaseInstance.firestore,
    user,
    loading,
  };

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
};
