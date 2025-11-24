
import { getTestimonialsPageData } from '@/lib/data';
import AdminTestimonialsClientPage from './_components/TestimonialsClientPage';

export default async function AdminTestimonialsPage() {
  const { allTestimonials, localizationConfig } = await getTestimonialsPageData();
  const languages = localizationConfig?.languages || [];

  return (
    <AdminTestimonialsClientPage
      initialTestimonials={allTestimonials}
      initialLanguages={languages}
    />
  );
}
