import { getTours, getCategories, getLocalizationSettings } from "@/lib/data";
import TourFilters from "@/components/TourFilters";
import { Locale } from "@/i18n-config";
import { getTranslatedValue } from "@/lib/utils";
import { getDictionary } from '@/get-dictionary';
import NoSsr from "@/components/NoSsr";


export async function generateMetadata({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.tours_page;
  return {
    title: t.meta_title,
    description: t.meta_description,
  };
}

export default async function ToursPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const toursData = await getTours();
  const categoriesData = await getCategories();
  const t = dictionary.tours_page;
  
  const categories = categoriesData.map(category => ({
      ...category,
      name: getTranslatedValue(category.name, lang) as string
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
        <TourFilters 
          tours={toursData} 
          categories={categories} 
          dictionary={dictionary}
          lang={lang}
        />
      </NoSsr>
    </div>
  );
}
