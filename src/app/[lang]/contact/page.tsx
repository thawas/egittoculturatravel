
import Image from 'next/image';
import ContactForm from './ContactForm';
import { Mail, Phone, MapPin } from 'lucide-react';
import { getSiteSettings, getContentItem } from '@/lib/data';
import { Locale } from '@/i18n-config';
import { getDictionary } from '@/get-dictionary';
import { TranslatableString } from '@/lib/types';

function getTranslatedValue(field: string | TranslatableString, lang: Locale) {
    if (typeof field === 'object' && field !== null && lang in field) {
        return (field as any)[lang] || (field as any).en;
    }
    return field as string;
}

export async function generateMetadata({ params: { lang } }: { params: { lang: Locale } }) {
    const dictionary = await getDictionary(lang);
    const t = dictionary.contact;
    return {
        title: t.meta_title,
        description: t.meta_description,
    };
}

export default async function ContactPage({ params: { lang } }: { params: { lang: Locale } }) {
  const settings = await getSiteSettings();
  const contactImage = await getContentItem('contact-image');
  const dictionary = await getDictionary(lang);
  const t = dictionary.contact;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{t.title}</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          {t.subtitle}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-16 items-start">
        <div className="space-y-8">
            <div className="p-6 rounded-lg border bg-card shadow-sm">
                 <h2 className="text-2xl font-semibold mb-4">{t.info_title}</h2>
                 <div className="space-y-4 text-muted-foreground">
                    {settings.contactEmail && (
                        <div className="flex items-center gap-4">
                            <Mail className="h-6 w-6 text-accent" />
                            <a href={`mailto:${settings.contactEmail}`} className="hover:text-accent">{settings.contactEmail}</a>
                        </div>
                    )}
                    {settings.contactPhone && (
                        <div className="flex items-center gap-4">
                            <Phone className="h-6 w-6 text-accent" />
                            <span>{settings.contactPhone}</span>
                        </div>
                    )}
                    {settings.address && (
                        <div className="flex items-center gap-4">
                            <MapPin className="h-6 w-6 text-accent" />
                            <span>{settings.address}</span>
                        </div>
                    )}
                 </div>
            </div>
            <div className="relative h-80 w-full rounded-lg overflow-hidden shadow-lg">
                <Image
                    src={contactImage.value as string}
                    alt={getTranslatedValue(contactImage.altText || 'Contact Us Image', lang)}
                    fill
                    className="object-cover"
                    data-ai-hint="egyptian hieroglyphics"
                />
            </div>
        </div>
        <div>
          <h2 className="text-2xl font-semibold mb-4">{t.form_title}</h2>
          <ContactForm dictionary={dictionary.contact} />
        </div>
      </div>
    </div>
  );
}
