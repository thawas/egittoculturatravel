import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";

export default async function MainLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(params.lang);
  return (
    <div className="flex flex-col min-h-screen">
      <Header dictionary={dictionary} lang={params.lang} />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}
