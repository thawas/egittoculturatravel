
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import ClientTourPage from "./ClientTourPage";

export default async function TourPage({ params }: { params: { slug: string, lang: Locale } }) {
  const { lang } = params;
  const dictionary = await getDictionary(lang);
  
  // The client component will get the slug from useParams, we just pass the dictionary
  return <ClientTourPage dictionary={dictionary} />;
}
