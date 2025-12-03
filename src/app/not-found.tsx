'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { i18n } from '@/i18n-config';
import { Loader } from 'lucide-react';
import { getSiteSettingsClient } from '@/lib/client-data';
import { SiteSettings } from '@/lib/definitions';
import Image from 'next/image';
import Link from 'next/link';

export default function NotFound() {
  const router = useRouter();
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    // Redirect to the default locale's homepage
    router.replace(`/${i18n.defaultLocale}`);
    
    // Fetch the logo
    const fetchLogo = async () => {
        const settings = await getSiteSettingsClient();
        setLogoUrl(settings?.footerLogoUrl || settings?.logoUrl || "https://firebasestorage.googleapis.com/v0/b/studio-3170562365-9c0cd.appspot.com/o/Hawas-websitec-white.png?alt=media&token=8b8b3a97-9e4b-4a6f-923f-011c75027c8a");
    }
    fetchLogo();
    
  }, [router]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-8 bg-[#18181b] text-white">
      {logoUrl && (
        <div className="mb-4">
          <Image
            src={logoUrl}
            alt="Loading Logo"
            width={240}
            height={84}
            priority
          />
        </div>
      )}
      <div className="flex items-center gap-4">
        <Loader className="h-8 w-8 animate-spin" />
        <p className="text-lg text-zinc-400">Welcome! Loading your experience...</p>
      </div>
       <p className="absolute bottom-4 text-xs text-zinc-500">
         Designed & powered by <Link href="https://hawasdesign.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">Hawas Design</Link>.
       </p>
    </div>
  );
}
