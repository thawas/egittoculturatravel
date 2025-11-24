
import { getTourBySlug } from "@/lib/data";
import { notFound } from "next/navigation";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import ClientTourPage from "../ClientTourPage";
import { Tour } from "@/lib/definitions";

/**
 * Temporary page to isolate and debug the tour detail view.
 */
export default async function TempTourPage({ params }: { params: { slug: string, lang: Locale } }) {
  const { slug, lang } = params;
  
  // Fetch data directly on the server
  const tour = await getTourBySlug(slug);
  
  if (!tour) {
    notFound();
  }
  
  const dictionary = await getDictionary(lang);

  return (
    <div className="bg-yellow-100/20 border-2 border-dashed border-yellow-500 p-4 m-4 rounded-lg">
      <h1 className="text-xl font-bold text-yellow-800">Debug View</h1>
      <p className="text-yellow-700 mb-4">This is a temporary page to isolate the tour detail component.</p>
      <div className="bg-background rounded-md shadow-inner">
         <ClientTourPage tour={tour as Tour} dictionary={dictionary} lang={lang} />
      </div>
    </div>
  );
}
