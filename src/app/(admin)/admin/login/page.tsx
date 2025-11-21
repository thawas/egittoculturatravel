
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
import FirebaseUI from '@/app/(admin)/_components/FirebaseUI';


export default function LoginPage() {
  const { user, auth, loading } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    // If the user is already logged in, redirect them to the admin dashboard.
    if (!loading && user) {
      router.push('/admin');
    }
  }, [user, loading, router]);

  // While Firebase is initializing, show a loading skeleton.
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

  // If we are done loading and the user is not logged in, show the login form.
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
            {/* We only render FirebaseUI when auth is available. */}
            {auth ? <FirebaseUI auth={auth} /> : <Skeleton className='h-40 w-full' />}
          </CardContent>
        </Card>
      </div>
    );
  }

  // If the user is logged in, we are redirecting, so we can return null.
  return null;
}
