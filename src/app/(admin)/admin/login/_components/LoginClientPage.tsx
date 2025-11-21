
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

const FirebaseUI = dynamic(() => import('@/app/(admin)/_components/FirebaseUI'), {
  ssr: false,
  loading: () => <Skeleton className="h-40 w-full" />,
});

export default function LoginClientPage() {
  const { user, auth, loading } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/admin');
    }
  }, [user, loading, router]);

  const authReady = !!auth;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Admin Login</CardTitle>
          <CardDescription>Sign in to manage your website</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Always visible debug info */}
          <div className="mb-4 rounded-md border bg-muted p-4 text-xs text-muted-foreground">
            <p><strong>Status:</strong> {loading ? 'Loading...' : 'Finished'}</p>
            <p><strong>User Authenticated:</strong> {user ? 'Yes' : 'No'}</p>
            <p><strong>Auth Object Ready:</strong> {authReady ? 'Yes' : 'No'}</p>
          </div>

          {/* Conditional rendering based on state */}
          {loading && (
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                Initializing Firebase...
              </p>
              <Skeleton className="h-40 w-full" />
            </div>
          )}

          {!loading && !user && authReady && (
            <FirebaseUI auth={auth} />
          )}

          {!loading && !authReady && (
            <div className="text-center p-4 bg-destructive/10 border border-destructive">
              <p className="font-bold text-destructive">Firebase Auth Not Available</p>
              <p className="text-sm text-destructive-foreground">Could not initialize the authentication service.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
