
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import ClientHomePage from "./_components/ClientHomePage";

// The server component now only passes the dictionary and lang.
// The client component will fetch its own data.
export default async function HomePage({
  params: { lang },
}: {
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(lang);

  return <ClientHomePage dictionary={dictionary} lang={lang} />;
}
