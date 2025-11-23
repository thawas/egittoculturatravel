
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import ClientHomePage from "./_components/ClientHomePage";
import { getTours, getPosts, getSliders } from "@/lib/data";
import { Tour, Post, Slider } from "@/lib/definitions";

export default async function HomePage({ params }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(params.lang);
  
  const [tours, posts, sliders] = await Promise.all([
    getTours(),
    getPosts(),
    getSliders(),
  ]);

  const featuredTours = tours.slice(0, 3);
  const featuredPosts = posts.filter(p => p.isPublished).slice(0, 3);

  return <ClientHomePage 
    dictionary={dictionary} 
    lang={params.lang}
    tours={featuredTours as Tour[]}
    posts={featuredPosts as Post[]}
    sliders={sliders as Slider[]}
  />;
}
