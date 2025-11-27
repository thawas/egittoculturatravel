

import { Locale } from '@/i18n-config';
import ClientLayout from './_components/ClientLayout';
import { getDictionary } from '@/lib/get-dictionary';

export default async function LangLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  // getDictionary can still be called here because the layout is a server component,
  // but we've removed the problematic DB call from it in a previous step.
  // Now it primarily loads the JSON files, which is safe.
  const dictionary = await getDictionary(lang);

  return (
      <ClientLayout lang={lang} dictionary={dictionary}>
        {children}
      </ClientLayout>
  );
}
