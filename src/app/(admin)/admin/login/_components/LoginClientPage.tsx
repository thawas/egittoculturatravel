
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

  console.log('[LoginClientPage] Render:', { loading, user: !!user, auth: !!auth });


  useEffect(() => {
    // If auth is done loading and we have a user, they are logged in.
    // Redirect them to the admin dashboard.
    console.log('[LoginClientPage] useEffect running. State:', { loading, user: !!user });
    if (!loading && user) {
        console.log('[LoginClientPage] User found, redirecting to /admin');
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
            <div className='p-4 border-dashed border-2 border-red-400 mb-4 text-xs'>
                <p><strong>DEBUG VIEW</strong></p>
                <p>Status: {loading ? 'Loading...' : 'Finished'}</p>
                <p>User Authenticated: {user ? 'Yes' : 'No'}</p>
                <p>Auth Object Ready: {auth ? 'Yes' : 'No'}</p>
            </div>
            
            {/* Show a loading state until Firebase Auth has been checked */}
            {(loading) && (
                 <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-4">
                       Initializing Firebase Auth...
                    </p>
                    <Skeleton className="h-40 w-full" />
                </div>
            )}
           
           {/* If not loading, and there's no user, show the login form */}
           {!loading && !user && auth && (
             <FirebaseUI auth={auth} />
           )}

            {!loading && !user && !auth && (
                 <div className="text-center p-4 bg-destructive/10 border border-destructive">
                    <p className="font-bold text-destructive">Auth object not ready</p>
                    <p className="text-sm text-destructive-foreground">The Firebase Auth service is not available yet.</p>
                </div>
            )}

         </CardContent>
       </Card>
     </div>
  );
}
