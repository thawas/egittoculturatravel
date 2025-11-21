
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

  console.log('LoginClientPage: Rendering. State:', {
    loading,
    user: user ? user.uid : 'null',
    authReady: !!auth,
  });


  useEffect(() => {
    console.log('LoginClientPage: useEffect for redirect check. State:', { loading, user: user ? user.uid : 'null' });
    // If the user is already logged in, redirect them to the admin dashboard.
    if (!loading && user) {
      console.log('LoginClientPage: User is logged in, redirecting to /admin');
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
            <div className="mb-4 p-4 border-dashed border-2 border-red-500 bg-red-50 text-red-900 text-xs">
                <h4 className="font-bold">DEBUG VIEW</h4>
                <p>Status: {loading ? 'Initializing/Loading Auth...' : 'Auth Loaded'}</p>
                <p>User: {user ? user.uid : 'null'}</p>
                <p>Auth Object Ready: {auth ? 'Yes' : 'No'}</p>
                 <p>Condition to show form (loading===false AND user===null): {(!loading && !user) ? 'MET' : 'NOT MET'}</p>
            </div>
          
            {(loading || user) && (
                 <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-4">
                        {loading ? 'Initializing Firebase Auth...' : 'User is logged in, preparing redirect...'}
                    </p>
                    <Skeleton className="h-40 w-full" />
                </div>
            )}
           
           {!loading && !user && auth && (
                <>
                    <p className="text-center text-sm text-green-600 font-bold mb-2">Auth is ready. Rendering FirebaseUI...</p>
                    <FirebaseUI auth={auth} />
                </>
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
