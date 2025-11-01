
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Topbar from '@/components/Topbar';
import { getSettings } from '@/lib/data';
import { FirebaseClientProvider } from '@/firebase';

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();

  return (
    <FirebaseClientProvider>
        <div className="flex min-h-screen flex-col">
            <Topbar settings={settings} />
            <Header settings={settings} />
            <main className="flex-grow">{children}</main>
            <Footer settings={settings} />
        </div>
    </FirebaseClientProvider>
  );
}
