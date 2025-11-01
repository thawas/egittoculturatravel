
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Topbar from '@/components/Topbar';
import { FirebaseClientProvider } from '@/firebase';
import type { SiteSettings } from '@/lib/types';

export default function MainLayout({
  children,
  settings
}: {
  children: React.ReactNode;
  settings: SiteSettings;
}) {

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
