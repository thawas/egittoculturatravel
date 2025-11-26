'use client';

import { Locale } from '@/i18n-config';
import ClientLayout from './_components/ClientLayout';
import { useParams } from 'next/navigation';

export default function LangLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const lang = params.lang as Locale;

  return (
      <ClientLayout lang={lang}>
        {children}
      </ClientLayout>
  );
}
