
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import ClientTourPage from "./ClientTourPage";

// The page is now a simple container that renders the client component.
// Data fetching is moved to the client component.
export default async function TourPage({ params }: { params: { slug: string, lang: Locale } }) {
  const { slug, lang } = params;
  const dictionary = await getDictionary(lang);

  return <ClientTourPage slug={slug} dictionary={dictionary} lang={lang} />;
}
