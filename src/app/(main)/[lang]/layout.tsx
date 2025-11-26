
import { Locale } from '@/i18n-config';
import { getDictionary } from '@/lib/get-dictionary';
import { Topbar } from '@/components/Topbar';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default async function LangLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(lang);

  return (
    <>
      <div className="sticky top-0 z-50">
        <Topbar lang={lang} dictionary={dictionary} />
        <Header dictionary={dictionary} lang={lang} />
      </div>
      <main className="flex-grow">{children}</main>
      <Footer
        lang={lang}
        footerDict={dictionary.footer}
        navDict={dictionary.navigation}
      />
    </>
  );
}
