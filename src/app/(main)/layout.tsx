

import { Locale } from '@/i18n-config';
import { getDictionary } from '@/lib/get-dictionary';
import { ClientOnly } from '@/components/ClientOnly';
import { Topbar } from '@/components/Topbar';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default async function MainLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(lang);

  return (
    <div className="flex flex-col min-h-screen">
        <main className="flex-grow">{children}</main>
    </div>
  );
}
