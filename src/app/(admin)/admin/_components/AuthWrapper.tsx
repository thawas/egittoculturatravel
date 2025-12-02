
'use client';

import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthorizedUser } from '@/hooks/useAdminUser';
import { Loader } from 'lucide-react';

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

    // This component now just returns the children once the user is authorized.
    // The layout is handled by the parent component (admin/layout.tsx).
    return <>{children}</>;
}
