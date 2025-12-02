
'use client';

import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthorizedUser } from '@/hooks/useAdminUser';
import { Loader } from 'lucide-react';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import AdminNav from './AdminNav';

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
    const { user, loading: authLoading } = useFirebase();
    const { isAuthorized, loading: userProfileLoading } = useAuthorizedUser();
    const router = useRouter();
    
    // Use the primary authLoading as the main source of truth for the initial load.
    const isLoading = authLoading || userProfileLoading;

    useEffect(() => {
        // This effect will run whenever the loading state or user presence changes.
        if (!isLoading) {
            if (!user) {
                // If not loading and no user, redirect to login.
                router.replace('/admin/login');
            } else if (!isAuthorized) {
                // If not loading, user exists, but is not authorized.
                router.replace('/admin/not-authorized');
            }
        }
    }, [user, isLoading, isAuthorized, router]);

    // Show a loader while the initial auth check or profile loading is in progress.
    // Also show loader if user is not authorized yet, to prevent brief flashes of content.
    if (isLoading || !user || !isAuthorized) {
        return (
            <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
                <Loader className="h-8 w-8 animate-spin" />
                <p className="text-lg text-muted-foreground">Loading Admin Panel...</p>
            </div>
        );
    }

    // If we reach this point, auth is loaded, user exists, and they are authorized.
    return (
      <div className="flex h-screen">
          <ResizablePanelGroup direction="horizontal">
              <ResizablePanel defaultSize={22} minSize={18} maxSize={25} className="min-w-[250px] h-screen">
                  <AdminNav />
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={78} className="min-w-[400px] h-screen">
                  <div className="flex-grow overflow-y-auto h-full">
                      {children}
                  </div>
              </ResizablePanel>
          </ResizablePanelGroup>
      </div>
    );
}
