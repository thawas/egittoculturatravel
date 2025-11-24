import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getTourBySlug } from "@/lib/data";
import ClientTourPage from "./ClientTourPage";
import { notFound } from "next/navigation";

// The page is now server-side rendered again for stability.
export default async function TourPage({ params }: { params: { slug: string, lang: Locale } }) {
  const { slug, lang } = params;
  const dictionary = await getDictionary(lang);
  const tour = await getTourBySlug(slug);

  if (!tour) {
    notFound();
  }

  return <ClientTourPage tour={tour} dictionary={dictionary} lang={lang} />;
}
