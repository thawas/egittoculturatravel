
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import ClientTourPage from "./ClientTourPage";

// The page is now a client-side rendered page to fetch its own data.
export default async function TourPage({ params }: { params: { slug: string, lang: Locale } }) {
  const { slug, lang } = params;
  const dictionary = await getDictionary(lang);
  
  // We pass the slug and dictionary. The client component does the fetching.
  return <ClientTourPage slug={slug} dictionary={dictionary} lang={lang} />;
}
