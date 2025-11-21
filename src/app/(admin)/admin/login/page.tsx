
'use client';

import { useEffect, useRef, useState } from 'react';
import { useFirebase } from '@/firebase/provider';
import { useRouter } from 'next/navigation';
import { GoogleAuthProvider, EmailAuthProvider, Auth } from 'firebase/auth';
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

const FirebaseUILogin = ({ auth }: { auth: Auth }) => {
    const uiContainerRef = useRef<HTMLDivElement>(null);
    const [uiInstance, setUiInstance] = useState<firebaseui.auth.AuthUI | null>(null);

    useEffect(() => {
        if (uiInstance === null && uiContainerRef.current) {
            const instance = firebaseui.auth.AuthUI.getInstance() || new firebaseui.auth.AuthUI(auth);
            instance.start(uiContainerRef.current, uiConfig);
            setUiInstance(instance);
        }
    }, [auth, uiInstance]);

    return <div ref={uiContainerRef} className="w-full" />;
};


export default function LoginPage() {
  const { user, auth, loading } = useFirebase();
  const router = useRouter();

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

  if (!user && auth) {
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
             <FirebaseUILogin auth={auth} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
