
'use client';

import { useFirebase } from '@/firebase/provider';
import { useRouter } from 'next/navigation';
import 'firebaseui/dist/firebaseui.css';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useEffect } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import FirebaseUI to ensure it's only loaded on the client side.
// This prevents server-side rendering issues with the firebaseui library.
const FirebaseUI = dynamic(
  () => import('@/app/(admin)/_components/FirebaseUI'),
  { 
    ssr: false, 
    loading: () => <Skeleton className='h-40 w-full' /> 
  }
);


export default function LoginPage() {
  const { user, auth, loading } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    // If the user is already logged in, redirect them to the admin dashboard.
    if (!loading && user) {
      router.push('/admin');
    }
  }, [user, loading, router]);

  // While the core Firebase auth state is loading, show a full-page skeleton.
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                <CardTitle className="text-2xl">Admin Login</CardTitle>
                <CardDescription>
                Initializing...
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Skeleton className='h-40 w-full' />
            </CardContent>
        </Card>
      </div>
    );
  }

  // If we are done loading and the user is not logged in, show the login UI.
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Admin Login</CardTitle>
            <CardDescription>
              Sign in to manage your website
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* The dynamically imported FirebaseUI component will render here.
                It shows its own loading skeleton until the firebaseui library is ready. */}
            {auth ? <FirebaseUI auth={auth} /> : <Skeleton className='h-40 w-full' />}
          </CardContent>
        </Card>
      </div>
    );
  }

  // If the user is logged in, we are redirecting, so we can return null or a loader.
  return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
        <p>Redirecting...</p>
      </div>
  );
}
