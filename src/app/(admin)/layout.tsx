
'use client';

import { Suspense } from 'react';
import { Loader } from 'lucide-react';

// This is the root layout for the (admin) group.
// It should not contain any protected logic, only the shell.
export default function UnprotectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={
        <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
            <Loader className="h-8 w-8 animate-spin" />
        </div>
    }>
        {children}
    </Suspense>
  );
}
