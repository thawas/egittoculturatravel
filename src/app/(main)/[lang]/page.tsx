
import { getDictionary } from "@/lib/get-dictionary";
import { getTours, getPosts, getCategories, getSliders } from "@/lib/data";
import { Locale } from "@/i18n-config";
import ClientHomePage from "./_components/ClientHomePage";

export default async function HomePage({ params }: { params: { lang: Locale } }) {
  const { lang } = params;
  const dictionary = await getDictionary(lang);
  
  // Data for the main page is fetched here.
  const [allTours, allPosts, allCategories, sliders] = await Promise.all([
    getTours(),
    getPosts(),
    getCategories(),
    getSliders()
  ]).catch(err => {
      console.error("Failed to fetch home page data:", err);
      return [[], [], [], []];
  });

  const tours = allTours.slice(0, 3);
  const posts = allPosts.filter(p => p.isPublished).slice(0, 3);

  // The settings are no longer passed from the layout.
  return <ClientHomePage tours={tours} posts={posts} categories={allCategories} dictionary={dictionary} lang={lang} sliders={sliders} />;
}
