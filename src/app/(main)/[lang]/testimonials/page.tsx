
import { Locale } from '@/i18n-config';
import ClientTestimonialsPage from './ClientTestimonialsPage';

// This is now a Server Component that fetches the lang
export default function TestimonialsPage({ params: { lang } }: { params: { lang: Locale } }) {

  // It passes the lang down as a simple prop
  return <ClientTestimonialsPage lang={lang} />;
}

