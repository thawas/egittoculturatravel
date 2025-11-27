
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getSiteSettings } from "@/lib/data";
import { SiteSettings } from "@/lib/definitions";
import ContactPageClient from "./_components/ContactPageClient";

export default async function ContactPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const settings = await getSiteSettings();

  return <ContactPageClient dictionary={dictionary} settings={settings} />;
}
