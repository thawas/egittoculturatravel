import { Locale, i18n } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import ClientTourPage from "./ClientTourPage";

// The page is now fully dynamic and data is fetched on the client.
// generateStaticParams has been removed to prevent build-time errors.

export default async function TourPage({ params }: { params: { slug: string, lang: Locale } }) {
  const { slug, lang } = params;
  const dictionary = await getDictionary(lang);

  // We are no longer fetching the specific tour here.
  // The client component will handle its own data fetching.
  // We just pass the slug and dictionary to it.

  return <ClientTourPage slug={slug} dictionary={dictionary} lang={lang} />;
}
