
import { getLocalizationSettings, getSiteSettings } from "@/lib/data";
import { i18n } from "@/i18n-config";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getDictionary } from "@/get-dictionary";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = i18n.defaultLocale;
  const dictionary = await getDictionary(lang);
  const settings = await getSiteSettings();

  return (
    <>
      <Header settings={settings} dictionary={dictionary.header} lang={lang} />
      <main className="flex-grow">{children}</main>
      <Footer settings={settings} dictionary={dictionary.footer} lang={lang} />
    </>
  );
}
