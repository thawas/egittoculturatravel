
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import ClientToursPage from "./_components/ClientToursPage";
import { getTours } from "@/lib/data";
import { Tour } from "@/lib/definitions";

export default async function ToursPage({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);
  const tours = await getTours();

  return <ClientToursPage dictionary={dictionary} lang={lang} tours={tours as Tour[]} />;
}
