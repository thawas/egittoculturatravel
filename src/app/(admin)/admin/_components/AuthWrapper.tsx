
'use client';

import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthorizedUser } from '@/hooks/useAdminUser';
import { Loader } from 'lucide-react';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import AdminNav from './_components/AdminNav';

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
    const { user, loading: authLoading } = useFirebase();
    const { isAuthorized, loading: userProfileLoading } = useAuthorizedUser();
    const router = useRouter();
    const loading = authLoading || userProfileLoading;

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.replace('/admin/login');
            } else if (!isAuthorized) {
                router.replace('/admin/not-authorized');
            }
        }
    }, [user, loading, isAuthorized, router]);

    if (loading || !isAuthorized || !user) {
        return (
            <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
                <Loader className="h-8 w-8 animate-spin" />
                <p className="text-lg text-muted-foreground">Loading Admin Panel...</p>
            </div>
        );
    }

    // The persistent layout with the ResizablePanelGroup is now rendered here,
    // ensuring it doesn't get re-rendered on page navigation.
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
