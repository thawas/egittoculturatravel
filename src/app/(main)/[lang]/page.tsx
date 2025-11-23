
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import ClientHomePage from "./_components/ClientHomePage";

export default async function HomePage({ params }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(params.lang);
  
  // The main page is now a simple wrapper. 
  // All data fetching is handled in the ClientHomePage component.
  return <ClientHomePage dictionary={dictionary} lang={params.lang} />;
}
