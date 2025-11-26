'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { i18n } from '@/i18n-config';
import { Loader } from 'lucide-react';

export default function NotFound() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the default locale's homepage
    router.replace(`/${i18n.defaultLocale}`);
  }, [router]);

  // Render a loading state while the redirect is happening
  return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4">
        <Loader className="h-8 w-8 animate-spin" />
        <p>Page not found. Redirecting...</p>
      </div>
  );
}
