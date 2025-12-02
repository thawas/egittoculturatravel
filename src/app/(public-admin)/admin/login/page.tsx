
'use client';
import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import FirebaseUI from '../../../(admin)/_components/FirebaseUI';
import { Loader } from 'lucide-react';
import { getSiteSettingsClient } from '@/lib/client-data';
import Image from 'next/image';
import Link from 'next/link';

export default function LoginPage() {
  const { user, loading, auth } = useFirebase();
  const router = useRouter();
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [backgroundUrl, setBackgroundUrl] = useState<string | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/admin');
    }
  }, [user, loading, router]);

  useEffect(() => {
    async function fetchSettings() {
      setSettingsLoading(true);
      const settings = await getSiteSettingsClient();
      if (settings?.logoUrl) {
        setLogoUrl(settings.logoUrl);
      }
      if (settings?.aiTripImageUrl) {
        setBackgroundUrl(settings.aiTripImageUrl);
      } else {
        setBackgroundUrl('https://picsum.photos/seed/ai-login/1920/1080');
      }
      setSettingsLoading(false);
    }
    fetchSettings();
  }, []);

  // Only show the main loader during the initial auth check.
  // If the user is null (logged out), we should proceed to show the form.
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
        <Loader className="animate-spin" />
        <p className="mt-4 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  // If there is a user, the useEffect above will redirect, so we can render a loader in the meantime.
  if (user) {
     return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
        <Loader className="animate-spin" />
        <p className="mt-4 text-muted-foreground">Redirecting...</p>
      </div>
    );
  }


  // Only render FirebaseUI if auth is available and user is not logged in
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center">
       <div 
            className="absolute inset-0 bg-cover bg-center" 
            style={{ 
                backgroundImage: backgroundUrl ? `url('${backgroundUrl}')` : "none",
                opacity: 0.25 
            }}
            data-ai-hint="abstract geometric"
        ></div>
      <div className="relative z-10 flex w-full max-w-md flex-col items-center justify-center p-4">
        <div className="mb-8 flex justify-center">
          {settingsLoading ? (
            <div className="h-32 w-[360px] bg-muted rounded-md animate-pulse"></div>
          ) : (
            logoUrl && (
              <Image
                src={logoUrl}
                alt="Site Logo"
                width={360}
                height={120}
                priority
              />
            )
          )}
        </div>
        <Card className="w-full bg-background/80 backdrop-blur-sm border-white/20">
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
       <div className="relative z-10 mt-8 text-xs text-center text-gray-500">
            Powered & developed by <Link href="https://hawasdesign.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-primary">Hawas Design</Link>
        </div>
    </div>
  );
}
