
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
  const dictionary = await getDictionary(lang);

  return (
      <ClientLayout lang={lang} dictionary={dictionary}>
        {children}
      </ClientLayout>
  );
}
