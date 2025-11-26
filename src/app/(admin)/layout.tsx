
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
  const { isAuthorized, loading: roleLoading } = useAuthorizedUser();
  const router = useRouter();
  const pathname = usePathname();

  const isLoading = authLoading || roleLoading;

  useEffect(() => {
    if (isLoading) {
      return; // Wait until all loading is complete
    }

    // Define routes that don't require authentication
    const publicAdminRoutes = ['/admin/login', '/admin/not-authorized'];

    // If no user is logged in, redirect to login page
    if (!user && !publicAdminRoutes.includes(pathname)) {
      router.replace('/admin/login');
      return;
    }
    
    // If a user is logged in but trying to access a public route
    if (user) {
        // If they are authorized and on a public route, redirect to dashboard
        if (isAuthorized && publicAdminRoutes.includes(pathname)) {
            router.replace('/admin');
            return;
        }
        // If they are not authorized and not already on the not-authorized page, redirect there
        if (!isAuthorized && !publicAdminRoutes.includes(pathname)) {
             router.replace('/admin/not-authorized');
             return;
        }
    }

  }, [user, isAuthorized, isLoading, router, pathname]);

  // Initial loading state for the entire admin section
  if (isLoading) {
     return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader className="animate-spin" />
        <p className="ml-4">Verifying access...</p>
      </div>
    );
  }

  // If we are on a public route, just render the children (e.g., login page)
  const isPublicRoute = ['/admin/login', '/admin/not-authorized'].includes(pathname);
  if (isPublicRoute) {
    return <>{children}</>;
  }

  // If user is not authorized, they would have been redirected.
  // This is a fallback to prevent rendering the layout for unauthorized users.
  if (!isAuthorized) {
    return (
       <div className="flex h-screen w-full items-center justify-center">
         <Loader className="animate-spin" />
         <p className="ml-4">Redirecting...</p>
      </div>
    );
  }
  
  // Render the main admin layout for authorized users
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
