'use client';

import { useFirebase } from '@/firebase/provider';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import 'firebaseui/dist/firebaseui.css';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

// Dynamically import FirebaseUI with SSR turned off.
const FirebaseUI = dynamic(() => import('@/app/(admin)/_components/FirebaseUI'), {
  ssr: false,
  loading: () => <Skeleton className="h-40 w-full" />,
});

export default function LoginClientPage() {
  const { user, auth, loading } = useFirebase();
  const router = useRouter();


  useEffect(() => {
    // If the user is already logged in, redirect them to the admin dashboard.
    if (!loading && user) {
      router.push('/admin');
    }
  }, [user, loading, router]);


  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
       <Card className="w-full max-w-md">
         <CardHeader className="text-center">
           <CardTitle className="text-2xl">Admin Login</CardTitle>
           <CardDescription>Sign in to manage your website</CardDescription>
         </CardHeader>
         <CardContent>
            {(loading || user) && (
                 <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-4">
                        {loading ? 'Initializing Firebase Auth...' : 'User is logged in, preparing redirect...'}
                    </p>
                    <Skeleton className="h-40 w-full" />
                </div>
            )}
           
           {!loading && !user && auth && (
             <FirebaseUI auth={auth} />
           )}
            {!loading && !user && !auth && (
                 <div className="text-center p-4 bg-yellow-50 border border-yellow-400">
                    <p className="font-bold text-yellow-800">Auth object not ready</p>
                    <p className="text-sm text-yellow-700">The Firebase Auth service is not available yet.</p>
                </div>
            )}

         </CardContent>
       </Card>
     </div>
  );
}
