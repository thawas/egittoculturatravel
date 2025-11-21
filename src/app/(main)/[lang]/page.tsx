
import { getDictionary } from "@/lib/get-dictionary";
import { getTours, getPosts, getCategories, getLocalizationConfig, getSiteSettings } from "@/lib/data";
import { Locale } from "@/i18n-config";
import ClientHomePage from "./_components/ClientHomePage";

export default async function HomePage({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);
  const allTours = await getTours();
  const allPosts = await getPosts();
  const allCategories = await getCategories();
  const settings = await getSiteSettings();

  const tours = allTours.slice(0, 3);
  const posts = allPosts.filter(p => p.isPublished).slice(0, 3);

  return <ClientHomePage tours={tours} posts={posts} categories={allCategories} dictionary={dictionary} settings={settings} lang={lang} />;
}

