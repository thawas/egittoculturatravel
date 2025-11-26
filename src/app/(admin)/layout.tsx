
'use client';

import { useFirebase } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { AdminNav } from './_components/AdminNav';
import { Loader } from 'lucide-react';
import { useAuthorizedUser } from '@/hooks/useAdminUser';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading: authLoading } = useFirebase();
  const { isAuthorized, loading: authCheckLoading } = useAuthorizedUser();
  const router = useRouter();
  const pathname = usePathname();

  const isLoading = authLoading || authCheckLoading;

  useEffect(() => {
    // If not loading and no user, redirect to login (except for the login page itself)
    if (!isLoading && !user && pathname !== '/admin/login' && pathname !== '/admin/not-authorized') {
      router.replace('/admin/login');
      return;
    }

    // If user is logged in but is not authorized, redirect to not-authorized page
    if (!isLoading && user && !isAuthorized && pathname !== '/admin/not-authorized' && pathname !== '/admin/login') {
       router.replace('/admin/not-authorized');
       return;
    }
    
    // If a non-authorized user tries to access the login page while logged in, send them to not-authorized
    if (!isLoading && user && !isAuthorized && pathname === '/admin/login') {
         router.replace('/admin/not-authorized');
         return;
    }
    
    // If an authorized user is logged in and tries to access login or not-authorized, send them to the dashboard
    if (!isLoading && user && isAuthorized && (pathname === '/admin/login' || pathname === '/admin/not-authorized')) {
        router.replace('/admin');
        return;
    }


  }, [user, isAuthorized, isLoading, router, pathname]);

  // Whitelist public admin routes
  const publicAdminRoutes = ['/admin/login', '/admin/not-authorized'];
  if (publicAdminRoutes.includes(pathname)) {
    return <>{children}</>;
  }
  
  if (isLoading) {
     return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader className="animate-spin" />
        <p className="ml-4">Verifying access...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    // This should be handled by the redirect, but it's a good fallback.
    return (
       <div className="flex h-screen w-full items-center justify-center">
         <Loader className="animate-spin" />
         <p className="ml-4">Redirecting...</p>
      </div>
    );
  }
  
  // Render layout for authenticated and authorized admin users
  return (
    <ResizablePanelGroup
      direction="horizontal"
      className="min-h-screen w-full rounded-lg border"
    >
      <ResizablePanel defaultSize={20} minSize={15} maxSize={25} className="!overflow-y-auto" style={{'--sidebar-width': '280px'} as React.CSSProperties}>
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
