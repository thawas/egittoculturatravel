
'use client';

import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthorizedUser } from '@/hooks/useAdminUser';
import { Loader } from 'lucide-react';
import AdminNav from './AdminNav';

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
    const { user, loading: authLoading } = useFirebase();
    const { isAuthorized, loading: userProfileLoading } = useAuthorizedUser();
    const router = useRouter();
    
    const isLoading = authLoading || userProfileLoading;

    useEffect(() => {
        if (!isLoading) {
            if (!user) {
                router.replace('/admin/login');
            } else if (!isAuthorized) {
                router.replace('/admin/not-authorized');
            }
        }
    }, [user, isLoading, isAuthorized, router]);

    if (isLoading || !user || !isAuthorized) {
        return (
            <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
                <Loader className="h-8 w-8 animate-spin" />
                <p className="text-lg text-muted-foreground">Loading Admin Panel...</p>
            </div>
        );
    }

    return (
      <div className="flex h-screen">
          <div className="w-[280px] h-screen flex-shrink-0 border-r">
              <AdminNav />
          </div>
          <main className="flex-grow overflow-y-auto h-screen">
              {children}
          </main>
      </div>
    );
}
