
'use client';

import AuthWrapper from './_components/AuthWrapper';
import { Suspense } from 'react';

// This root layout for the admin section now only contains the Suspense boundary
// and the AuthWrapper, which will manage the persistent layout.
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
      <Suspense fallback={<div>Loading page...</div>}>
          <AuthWrapper>
            {children}
          </AuthWrapper>
      </Suspense>
  );
}
