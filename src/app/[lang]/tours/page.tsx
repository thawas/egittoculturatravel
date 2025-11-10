import { getTours, getCategories, getLocalizationSettings } from "@/lib/data";
import TourFilters from "@/components/TourFilters";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/get-dictionary";
import { getTranslatedValue } from "@/lib/utils";
import { ClientProviders } from "../ClientProviders";


export async function generateMetadata({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.tours_page;
  return {
    title: t.meta_title,
    description: t.meta_description,
  };
}

export default async function ToursPage({ params: { lang } }: { params: { lang: Locale } }) {
  const toursData = await getTours();
  const categoriesData = await getCategories();
  const dictionary = await getDictionary(lang);
  const localization = await getLocalizationSettings();
  const t = dictionary.tours_page;

  const tours = toursData.map(tour => ({
      ...tour,
      title: getTranslatedValue(tour.title, lang),
      description: getTranslatedValue(tour.description, lang),
      url: `/${lang}/tours/${tour.slug}`
  }));
  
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
      <ClientProviders
        currencies={localization.currencies}
        defaultCurrencyCode={localization.defaultCurrency}
      >
        <TourFilters 
          tours={tours} 
          categories={categories} 
          dictionary={dictionary}
        />
      </ClientProviders>
    </div>
  );
}
