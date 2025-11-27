
'use client';

import { useFirebase } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { AdminNav } from './_components/AdminNav';
import { Loader, Menu } from 'lucide-react';
import { useAuthorizedUser } from '@/hooks/useAdminUser';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import {
    Sheet,
    SheetContent,
    SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from '@/components/ui/button';

const restrictedEditorRoutes = ['/admin/users', '/admin/settings', '/admin/localization'];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading: authLoading } = useFirebase();
  const { isAuthorized, loading: roleLoading, role } = useAuthorizedUser();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLoading = authLoading || roleLoading;

  useEffect(() => {
    if (isLoading) {
      return; // Wait until all loading is complete
    }

    const publicAdminRoutes = ['/admin/login', '/admin/not-authorized'];

    // If no user is logged in and not on a public route, redirect to login
    if (!user && !publicAdminRoutes.includes(pathname)) {
      router.replace('/admin/login');
      return;
    }
    
    if (user) {
        // If authorized and on a public route, redirect to dashboard
        if (isAuthorized && publicAdminRoutes.includes(pathname)) {
            router.replace('/admin');
            return;
        }
        // If not authorized and not on the "not-authorized" page, redirect there
        if (!isAuthorized && !publicAdminRoutes.includes(pathname)) {
             router.replace('/admin/not-authorized');
             return;
        }
        // If user is an editor and trying to access a restricted route
        if (role === 'editor' && restrictedEditorRoutes.some(route => pathname.startsWith(route))) {
            toast({
                variant: 'destructive',
                title: 'Access Denied',
                description: 'You are not authorized to access that page.',
            });
            router.replace('/admin');
            return;
        }
    }

  }, [user, isAuthorized, isLoading, router, pathname, role, toast]);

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
    <>
      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-50 flex h-16 items-center justify-between border-b bg-background px-4">
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0">
             <div onClick={() => setMobileMenuOpen(false)}>
                <AdminNav role={role} />
            </div>
          </SheetContent>
        </Sheet>
        <span className="font-bold text-lg">Admin Panel</span>
        <div>{/* Placeholder for potential actions */}</div>
      </header>

      {/* Desktop Layout */}
      <div className="hidden md:block">
        <ResizablePanelGroup
          direction="horizontal"
          className="min-h-screen w-full rounded-lg border"
        >
          <ResizablePanel defaultSize={20} minSize={15} maxSize={25} className="!overflow-y-auto" style={{'--sidebar-width': '280px'} as React.CSSProperties}>
            <AdminNav role={role} />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={80} className="flex flex-col">
            <div className="flex-grow h-0 overflow-y-auto">
              {children}
            </div>
            <footer className="border-t p-3 text-right text-xs text-muted-foreground">
                Powered & developed by <Link href="https://hawasdesign.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-primary">Hawas Design</Link>
            </footer>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

       {/* Mobile Content */}
        <main className="md:hidden flex flex-col flex-grow">
            <div className="flex-grow p-4 sm:p-6 lg:p-8">
                {children}
            </div>
             <footer className="border-t p-3 text-right text-xs text-muted-foreground">
                Powered & developed by <Link href="https://hawasdesign.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-primary">Hawas Design</Link>
            </footer>
        </main>
    </>
  );
}
