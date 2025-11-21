'use client';

import { useEffect, useRef } from 'react';
import { useFirebase } from '@/firebase/provider';
import { useRouter } from 'next/navigation';
import { GoogleAuthProvider, EmailAuthProvider } from 'firebase/auth';
import * as firebaseui from 'firebaseui';
import 'firebaseui/dist/firebaseui.css';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const uiConfig: firebaseui.auth.Config = {
  signInFlow: 'popup',
  signInOptions: [
    GoogleAuthProvider.PROVIDER_ID,
    EmailAuthProvider.PROVIDER_ID,
  ],
  callbacks: {
    signInSuccessWithAuthResult: () => false,
  },
};

export default function LoginPage() {
  const { user, auth, loading } = useFirebase();
  const router = useRouter();
  const uiContainerRef = useRef<HTMLDivElement>(null);
  const uiInitialized = useRef(false);

  useEffect(() => {
    if (!loading && auth && uiContainerRef.current && !uiInitialized.current) {
      // Mark as initialized immediately to prevent re-runs
      uiInitialized.current = true;
      // Get or create a new FirebaseUI instance
      const ui = firebaseui.auth.AuthUI.getInstance() || new firebaseui.auth.AuthUI(auth);
      // Start the UI
      ui.start(uiContainerRef.current, uiConfig);
    }
  }, [loading, auth]);
  
  useEffect(() => {
    if (!loading && user) {
      router.push('/admin');
    }
  }, [user, loading, router]);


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
             <div ref={uiContainerRef} className="w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // If the user is logged in, this component will redirect, so we can return null.
  return null;
}
