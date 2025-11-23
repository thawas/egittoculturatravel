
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
      <ClientOnly>
        <div className="sticky top-0 z-50">
          <Topbar lang={lang} dictionary={dictionary} />
          <Header dictionary={dictionary} lang={lang} />
        </div>
      </ClientOnly>
      <main className="flex-grow">{children}</main>
      <ClientOnly>
        <Footer
          lang={lang}
          footerDict={dictionary.footer}
          navDict={dictionary.navigation}
        />
      </ClientOnly>
    </div>
  );
}
