
'use client';

import React from 'react';
import { FirebaseProvider } from './provider';

interface FirebaseClientProviderProps {
  children: React.ReactNode;
}

export const FirebaseClientProvider: React.FC<FirebaseClientProviderProps> = ({ children }) => {
  return <FirebaseProvider>{children}</FirebaseProvider>;
};
