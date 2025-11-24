
import { getCategoriesPageData } from '@/lib/data';
import AdminCategoriesClientPage from './_components/CategoriesClientPage';

export default async function AdminCategoriesPage() {
  const { allCategories, localizationConfig } = await getCategoriesPageData();
  const languages = localizationConfig?.languages || [];

  return (
    <AdminCategoriesClientPage
      initialCategories={allCategories}
      initialLanguages={languages}
    />
  );
}
