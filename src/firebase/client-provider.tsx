
'use client';

import React from 'react';
import { FirebaseProvider } from './provider';

interface ClientProviderProps {
  children: React.ReactNode;
}

export const FirebaseClientProvider: React.FC<ClientProviderProps> = ({ children }) => {
  return (
    <FirebaseProvider>
        {children}
    </FirebaseProvider>
  );
};
