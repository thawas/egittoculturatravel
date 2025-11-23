
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import ClientToursPage from "./_components/ClientToursPage";

export default async function ToursPage({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);

  // This component no longer fetches data. It just renders the client component.
  return <ClientToursPage dictionary={dictionary} lang={lang} />;
}
