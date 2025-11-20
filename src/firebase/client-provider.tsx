'use client';

import React from 'react';
import { FirebaseProvider } from './provider';
import { CurrencyProvider } from '@/context/CurrencyContext';

interface ClientProviderProps {
  children: React.ReactNode;
}

export const FirebaseClientProvider: React.FC<ClientProviderProps> = ({ children }) => {
  return (
    <FirebaseProvider>
      <CurrencyProvider>
        {children}
      </CurrencyProvider>
    </FirebaseProvider>
  );
};
