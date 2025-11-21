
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
// This is the key to ensuring it only runs on the client.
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

  // While the core Firebase auth state is loading, or if we are logged in and redirecting, show a loader.
  if (loading || user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Admin Login</CardTitle>
            <CardDescription>
              {user ? 'Redirecting...' : 'Initializing...'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // If we are done loading and the user is not logged in, show the login UI.
  // We explicitly check if `auth` is ready before rendering FirebaseUI.
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Admin Login</CardTitle>
          <CardDescription>Sign in to manage your website</CardDescription>
        </CardHeader>
        <CardContent>
          {auth ? <FirebaseUI auth={auth} /> : <Skeleton className="h-40 w-full" />}
        </CardContent>
      </Card>
    </div>
  );
}
