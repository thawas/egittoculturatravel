
import TripPlanner from './TripPlanner';
import { Locale } from '@/i18n-config';
import { getContentItem } from '@/lib/data';
import { getTranslatedValue } from '@/lib/utils';
import { getDictionary } from '@/get-dictionary';


export async function generateMetadata({ params: { lang } }: { params: { lang: Locale }}) {
    const dictionary = await getDictionary(lang);
    const t = dictionary.plan_page;
    return {
        title: t.meta_title,
        description: t.meta_description,
    };
}

export default async function PlanPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.plan_page;
  
  const titleContent = await getContentItem('plan-title');
  const subtitleContent = await getContentItem('plan-subtitle');

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          {getTranslatedValue(titleContent.value, lang, 'en', t.title)}
        </h1>
        <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
          {getTranslatedValue(subtitleContent.value, lang, 'en', t.subtitle)}
        </p>
      </div>
      <div className="max-w-4xl mx-auto">
        <TripPlanner dictionary={dictionary.trip_planner_form} />
      </div>
    </div>
  );
}
