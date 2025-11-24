
'use client';
import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import FirebaseUI from '../../_components/FirebaseUI';
import { Loader } from 'lucide-react';

export default function LoginPage() {
  const { user, loading, auth } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace('/admin');
    }
  }, [user, loading, router]);

  if (loading || user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
        <Loader className="animate-spin" />
        <p className="mt-4 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  // Only render FirebaseUI if auth is available and user is not logged in
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Admin Sign In</CardTitle>
          <CardDescription>
            Sign in to your account to manage the website.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {auth ? <FirebaseUI auth={auth} /> : <p>Initializing authentication...</p>}
        </CardContent>
      </Card>
    </div>
  );
}
