'use client';

import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader } from 'lucide-react';

// This component now ONLY handles the auth check and redirection.
// The layout is handled by the parent layout.tsx file.
export default function AuthWrapper({ children }: { children: React.ReactNode }) {
    const { user, loading: authLoading } = useFirebase();
    const router = useRouter();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        if (authLoading) {
            setIsChecking(true);
            return;
        }

        if (!user) {
            router.replace('/admin/login');
            // We don't set isChecking to false here, to avoid a flash of content
            return;
        }
        
        // If we have a user, we can stop checking and render the children
        setIsChecking(false);

    }, [user, authLoading, router]);
    

    if (isChecking) {
        return (
            <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
                <Loader className="h-8 w-8 animate-spin" />
                <p className="text-lg text-muted-foreground">Authenticating...</p>
            </div>
        );
    }
    
    // If not checking and we have a user, render the protected content
    return <>{children}</>;
}
