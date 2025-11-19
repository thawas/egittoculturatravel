
import { getDictionary } from "@/lib/get-dictionary";
import { getTours } from "@/lib/data";
import { Locale } from "@/i18n-config";
import ClientHomePage from "./_components/ClientHomePage";

export default async function HomePage({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);
  const allTours = await getTours();
  const tours = allTours.slice(0, 6);

  return <ClientHomePage tours={tours} dictionary={dictionary} />;
}
