import { Locale, i18n } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getTours } from "@/lib/data"; // Using server-side fetch for generating params
import ClientTourPage from "./ClientTourPage";

export async function generateStaticParams() {
  const tours = await getTours();
  
  const params = i18n.locales.flatMap((locale) => 
    tours.map((tour) => ({
      lang: locale,
      slug: tour.slug,
    }))
  );

  return params;
}

export default async function TourPage({ params }: { params: { slug: string, lang: Locale } }) {
  const { slug, lang } = params;
  const dictionary = await getDictionary(lang);

  // We are no longer fetching the specific tour here.
  // The client component will handle its own data fetching.
  // We just pass the slug and dictionary to it.

  return <ClientTourPage slug={slug} dictionary={dictionary} lang={lang} />;
}
