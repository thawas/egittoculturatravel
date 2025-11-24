
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import ClientToursPage from "./_components/ClientToursPage";

// The server component now only passes the dictionary and lang.
// The client component will fetch its own data.
export default async function ToursPage({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);
  
  return (
      <ClientToursPage dictionary={dictionary} lang={lang} />
  );
}
