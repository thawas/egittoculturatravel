'use client';

import { Locale } from '@/i18n-config';
import ClientLayout from './_components/ClientLayout';

export default function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  return (
      <ClientLayout lang={params.lang}>
        {children}
      </ClientLayout>
  );
}
