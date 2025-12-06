
'use client';

import { Suspense } from 'react';
import { Loader } from 'lucide-react';
import AdminLayout from './admin/layout';

export default function ProtectedAdminLayout({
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
        <AdminLayout>{children}</AdminLayout>
      </Suspense>
  );
}
