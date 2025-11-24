
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function LoginClientPage() {
  const router = useRouter();

  useEffect(() => {
    // Since there is no more login, redirect to the admin dashboard.
    router.replace('/admin');
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Redirecting</CardTitle>
          <CardDescription>The login page has been removed. Redirecting to the admin dashboard...</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">Please wait...</p>
        </CardContent>
      </Card>
    </div>
  );
}
