

import { Locale } from '@/i18n-config';
import ClientLayout from './_components/ClientLayout';

export default async function LangLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  // The dictionary is no longer fetched here on the server.
  // It will be fetched on the client inside ClientLayout.
  return (
      <ClientLayout lang={lang}>
        {children}
      </ClientLayout>
  );
}
