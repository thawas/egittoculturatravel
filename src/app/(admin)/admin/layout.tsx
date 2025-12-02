
'use client';

import { Suspense } from 'react';
import AdminNav from './_components/AdminNav';
import { Loader } from 'lucide-react';
import AuthWrapper from './_components/AuthWrapper';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthWrapper>
      {(authProps) => (
        <div className="admin-panel flex h-screen bg-muted/40">
          <div className="hidden md:block w-[280px] flex-shrink-0 border-r bg-background h-screen">
            <AdminNav 
              permissions={authProps.permissions} 
              isSuperAdmin={authProps.isSuperAdmin} 
              profile={authProps.profile} 
            />
          </div>
          <main className="flex-grow overflow-y-auto h-screen">
            <Suspense fallback={
              <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
                <Loader className="h-8 w-8 animate-spin" />
              </div>
            }>
              {children}
            </Suspense>
          </main>
        </div>
      )}
    </AuthWrapper>
  );
}
