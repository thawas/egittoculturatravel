
import { Locale } from '@/i18n-config';
import ClientTestimonialsPage from './ClientTestimonialsPage';
import { getDictionary } from '@/lib/get-dictionary';
import { getTestimonials } from '@/lib/data';

export default async function TestimonialsPage({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);
  const allTestimonials = await getTestimonials();
  const visibleTestimonials = allTestimonials.filter(t => t.isVisible);

  return <ClientTestimonialsPage testimonials={visibleTestimonials} lang={lang} />;
}
