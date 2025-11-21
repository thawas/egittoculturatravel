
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

const FirebaseUI = dynamic(
  () => import('@/app/(admin)/_components/FirebaseUI'),
  { ssr: false, loading: () => <Skeleton className='h-32 w-full' /> }
);


export default function LoginPage() {
  const { user, auth, loading } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/admin');
    }
  }, [user, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                <CardTitle className="text-2xl">Admin Login</CardTitle>
                <CardDescription>
                Loading authentication...
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Skeleton className='h-32 w-full' />
            </CardContent>
        </Card>
      </div>
    );
  }

  // If the user is not logged in and Firebase is ready, show the login form.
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
            {auth ? <FirebaseUI auth={auth} /> : <Skeleton className='h-32 w-full' />}
          </CardContent>
        </Card>
      </div>
    );
  }

  // If the user is logged in, this component will redirect, so we can return null.
  return null;
}
