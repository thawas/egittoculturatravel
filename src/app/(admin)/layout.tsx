'use client';

import { useFirebase } from '@/firebase/provider';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { AdminNav } from './_components/AdminNav';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useFirebase();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // If we're not loading, there's no user, AND we're not on the login page, redirect.
    if (!loading && !user && pathname !== '/admin/login') {
      router.push('/admin/login');
    }
  }, [user, loading, router, pathname]);

  // If the user is on the login page, just render the children (the login form).
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // If we are on any other admin page and auth is loading or there's no user, show skeleton.
  if (loading || !user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <div className="flex w-full p-4">
          <Skeleton className="h-[90vh] w-1/5 rounded-lg" />
          <div className="w-4/5 pl-4">
            <Skeleton className="h-[90vh] w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  // If user is logged in, show the admin dashboard layout.
  return (
    <ResizablePanelGroup
      direction="horizontal"
      className="min-h-screen w-full rounded-lg border"
    >
      <ResizablePanel defaultSize={20} minSize={15} maxSize={25} className="!overflow-y-auto">
        <AdminNav />
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={80}>
        <div className="h-screen overflow-y-auto">
          {children}
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
