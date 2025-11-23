
import { getTours } from "@/lib/actions";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import ClientToursPage from "./_components/ClientToursPage";


export default async function ToursPage({ params: { lang } }: { params: { lang: Locale } }) {
  const [allTours, dictionary] = await Promise.all([
    getTours(),
    getDictionary(lang)
  ]);

  return (
    <ClientToursPage tours={allTours} dictionary={dictionary} lang={lang} />
  );
}

