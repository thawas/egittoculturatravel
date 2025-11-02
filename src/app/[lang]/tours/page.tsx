

import { getTours, getSettings } from "@/lib/data";
import TourFilters from "@/components/TourFilters";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/get-dictionary";


export async function generateMetadata({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);
  return {
    title: `Explore Our Egypt Tours | EgittoCultura`,
    description: "Browse our collection of curated tours and find your next adventure in Egypt.",
  };
}

export default async function ToursPage({ params: { lang } }: { params: { lang: Locale } }) {
  const tours = await getTours();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Find Your Perfect Egyptian Adventure</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          We offer a wide range of tours to suit every traveler. Explore our curated experiences below.
        </p>
      </div>
      <TourFilters tours={tours} lang={lang} />
    </div>
  );
}

    

    