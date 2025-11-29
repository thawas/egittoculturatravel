
'use client';
import { Locale } from '@/i18n-config';
import { useParams } from 'next/navigation';
import ClientHomePage from './_components/ClientHomePage';
import { Suspense } from 'react';

// This is now a simple Server Component that renders the client-side logic.
export default function HomePage() {
    const params = useParams();
    const lang = params.lang as Locale;
    
    return (
      <Suspense fallback={<div>Loading...</div>}>
        <ClientHomePage lang={lang} />
      </Suspense>
    );
}
