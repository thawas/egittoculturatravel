
import TripPlanner from './TripPlanner';
import { Locale } from '@/i18n-config';
import { getDictionary } from '@/get-dictionary';
import { getContentItem } from '@/lib/data';

export async function generateMetadata({ params: { lang } }: { params: { lang: Locale } }) {
    const dictionary = await getDictionary(lang);
    const t = dictionary.plan_page;
    return {
        title: t.meta_title,
        description: t.meta_description,
    };
}

export default async function PlanPage({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.plan_page;
  
  const titleContent = await getContentItem('plan-title');
  const subtitleContent = await getContentItem('plan-subtitle');

  // Helper to get translated value or fallback
  const getTranslatedValue = (item: any, fallback: string) => {
    if (typeof item.value === 'object') {
      return item.value[lang] || item.value.en || fallback;
    }
    return item.value || fallback;
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          {getTranslatedValue(titleContent, t.title)}
        </h1>
        <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
          {getTranslatedValue(subtitleContent, t.subtitle)}
        </p>
      </div>
      <div className="max-w-4xl mx-auto">
        <TripPlanner dictionary={dictionary.trip_planner_form} />
      </div>
    </div>
  );
}
