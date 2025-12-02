
'use client';
import { Locale } from '@/i18n-config';
import { useParams } from 'next/navigation';
import ClientHomePage from './_components/ClientHomePage';
import { Suspense } from 'react';

// This is now a simple Server Component that renders the client-side logic.
export default function HomePage({ params: { lang } }: { params: { lang: Locale } }) {
    
    return (
      <Suspense fallback={<div>Loading...</div>}>
        <ClientHomePage lang={lang} />
      </Suspense>
    );
}
