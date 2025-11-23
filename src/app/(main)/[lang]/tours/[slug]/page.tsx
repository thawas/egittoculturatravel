
import { getTourBySlug } from "@/lib/actions";
import { notFound } from "next/navigation";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import ClientTourPage from "./ClientTourPage";
import { Tour } from "@/lib/definitions";

export default async function TourPage({ params }: { params: { slug: string, lang: Locale } }) {
  const { slug, lang } = params;
  
  const [tour, dictionary] = await Promise.all([
    getTourBySlug(slug),
    getDictionary(lang)
  ]);
  
  if (!tour) {
    notFound();
  }

  return <ClientTourPage tour={tour as Tour} dictionary={dictionary} lang={lang} />;
}
