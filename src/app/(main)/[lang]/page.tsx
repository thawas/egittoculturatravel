
import { getDictionary } from "@/lib/get-dictionary";
import { getTours, getPosts, getCategories, getSiteSettings, getSliders } from "@/lib/data";
import { Locale } from "@/i18n-config";
import ClientHomePage from "./_components/ClientHomePage";

export default async function HomePage({ params }: { params: { lang: Locale } }) {
  const { lang } = params;
  const dictionary = await getDictionary(lang);
  const [allTours, allPosts, allCategories, settings, sliders] = await Promise.all([
    getTours(),
    getPosts(),
    getCategories(),
    getSiteSettings(),
    getSliders()
  ]);

  const tours = allTours.slice(0, 3);
  const posts = allPosts.filter(p => p.isPublished).slice(0, 3);

  return <ClientHomePage tours={tours} posts={posts} categories={allCategories} dictionary={dictionary} lang={lang} settings={settings} sliders={sliders} />;
}
