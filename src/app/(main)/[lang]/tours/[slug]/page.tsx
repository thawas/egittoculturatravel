
import { Locale, i18n } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getTourBySlug, getTours } from "@/lib/data";
import ClientTourPage from "./ClientTourPage";
import { notFound }p from 'next/navigation';

export async function generateStaticParams({ params: { lang } }: { params: { lang: Locale } }) {
  // To avoid fetching for each language, we can just get all tours once.
  // The language parameter is available if you need to generate slugs based on language.
  const tours = await getTours();
  
  // Create params for each tour slug for the current language
  // And for all other languages to ensure pages are generated for all locales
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
  const tour = await getTourBySlug(slug);

  if (!tour) {
    notFound();
  }

  return <ClientTourPage tour={tour} dictionary={dictionary} lang={lang} />;
}
