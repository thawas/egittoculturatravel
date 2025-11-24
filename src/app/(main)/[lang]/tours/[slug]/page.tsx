
import { getTourBySlug } from "@/lib/actions";
import { notFound } from "next/navigation";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import ClientTourPage from "./ClientTourPage";
import { Tour } from "@/lib/definitions";

export default async function TourPage({ params }: { params: { slug: string, lang: Locale } }) {
  const { slug, lang } = params;
  
  // Fetch data sequentially for more stable rendering
  const tour = await getTourBySlug(slug);
  
  if (!tour) {
    notFound();
  }
  
  const dictionary = await getDictionary(lang);

  return <ClientTourPage tour={tour as Tour} dictionary={dictionary} lang={lang} />;
}
