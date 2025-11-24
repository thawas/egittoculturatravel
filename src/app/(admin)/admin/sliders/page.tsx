
import { getSlidersPageData } from '@/lib/data';
import AdminSlidersClientPage from './_components/SlidersClientPage';

export default async function AdminSlidersPage() {
  const { allSliders, localizationConfig } = await getSlidersPageData();
  const languages = localizationConfig?.languages || [];

  return (
    <AdminSlidersClientPage
      initialSliders={allSliders}
      initialLanguages={languages}
    />
  );
}
