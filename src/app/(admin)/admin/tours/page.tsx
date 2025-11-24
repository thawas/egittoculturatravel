
import { getToursPageData } from '@/lib/data';
import { Tour, Category, Language } from '@/lib/definitions';
import AdminToursClientPage from './_components/ToursClientPage';

export default async function AdminToursPage() {
  const { allTours, allCategories, localizationConfig } = await getToursPageData();
  const languages = localizationConfig?.languages || [];

  return (
    <AdminToursClientPage
      initialTours={allTours}
      initialCategories={allCategories}
      initialLanguages={languages}
    />
  );
}
