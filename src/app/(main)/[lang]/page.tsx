
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import ClientHomePage from "./_components/ClientHomePage";

export default async function HomePage({ params }: { params: { lang: Locale } }) {
  const { lang } = params;
  const dictionary = await getDictionary(lang);
  
  // Data is no longer fetched on the server for this page.
  // The ClientHomePage component will now be responsible for fetching all its data.
  return <ClientHomePage dictionary={dictionary} lang={lang} />;
}
