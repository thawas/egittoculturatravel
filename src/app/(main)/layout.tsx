
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Topbar from '@/components/Topbar';
import { FirebaseClientProvider } from '@/firebase';
import { getSettings } from '@/lib/data';

export default async function MainLayout({
  children,
  dictionary,
  lang,
}: {
  children: React.ReactNode;
  dictionary: any;
  lang: string;
}) {
  const settings = await getSettings();

  return (
    <FirebaseClientProvider>
        <div className="flex min-h-screen flex-col">
            <Topbar settings={settings} lang={lang} />
            <Header settings={settings} dictionary={dictionary.header} lang={lang} />
            <main className="flex-grow">{children}</main>
            <Footer settings={settings} dictionary={dictionary.footer} lang={lang}/>
        </div>
    </FirebaseClientProvider>
  );
}
