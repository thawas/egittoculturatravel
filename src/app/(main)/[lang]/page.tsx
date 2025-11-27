
import { Locale } from '@/i18n-config';
import { getHomePageData } from '@/lib/data';
import ClientHomePage from './_components/ClientHomePage';
import { getDictionary } from '@/lib/get-dictionary';

export default async function HomePage({
  params: { lang },
}: {
  params: { lang: Locale };
}) {
  // Fetch all data on the server in one go.
  const { sliders, tours, posts, settings } = await getHomePageData();
  const dictionary = await getDictionary(lang);

  return (
    <ClientHomePage
      lang={lang}
      dictionary={dictionary}
      sliders={sliders}
      tours={tours}
      posts={posts}
      settings={settings}
    />
  );
}
