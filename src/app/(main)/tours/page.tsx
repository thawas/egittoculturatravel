

import { getTours, getCategories } from "@/lib/data";
import { getDictionary } from "@/get-dictionary";
import TourFilters from "@/components/TourFilters";
import { i18n, Locale } from "@/i18n-config";
import { getTranslatedValue } from "@/lib/utils";
import NoSsr from "@/components/NoSsr";


export const metadata = {
  title: "Explore Our Egypt Tours | EgittoCultura",
  description: "Browse our collection of curated tours and find your next adventure in Egypt.",
};

export default async function ToursPage({ params: { lang } }: { params: { lang: Locale }}) {
  const tours = await getTours();
  const categoriesData = await getCategories();
  const dictionary = await getDictionary(lang);
  const t = dictionary.tours_page;

  const categories = categoriesData.map(c => ({
    ...c,
    name: getTranslatedValue(c.name, lang)
  }));


  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{t.title}</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          {t.subtitle}
        </p>
      </div>
      <NoSsr>
        <TourFilters tours={tours} categories={categories} dictionary={dictionary} lang={lang} />
      </NoSsr>
    </div>
  );
}
