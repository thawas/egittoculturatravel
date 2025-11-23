
import { getTourBySlug } from "@/lib/actions";
import { notFound } from "next/navigation";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import ClientTourPage from "./ClientTourPage";
import { Tour } from "@/lib/definitions";

export default async function TourPage({ params }: { params: { slug: string, lang: Locale } }) {
  const { slug, lang } = params;
  
  console.log(`[TourPage] Loading page for slug: "${slug}" and lang: "${lang}"`);

  const [tour, dictionary] = await Promise.all([
    getTourBySlug(slug),
    getDictionary(lang)
  ]);
  
  console.log('[TourPage] Tour data fetched from DB:', tour ? `Tour ID: ${tour.id}` : 'null');

  if (!tour) {
    console.error(`[TourPage] Tour with slug "${slug}" not found. Triggering 404.`);
    notFound();
  }

  return <ClientTourPage tour={tour as Tour} dictionary={dictionary} lang={lang} />;
}
