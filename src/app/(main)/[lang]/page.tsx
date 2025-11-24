import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import ClientHomePage from "./_components/ClientHomePage";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getHomePageData } from "@/lib/client-data";
import FeaturedTours from "./_components/FeaturedTours";
import { Tour } from "@/lib/definitions";

function HomePageSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-[70vh] w-full" />
      <div className="container mx-auto py-12 px-4 space-y-4">
        <Skeleton className="h-8 w-1/4" />
        <Skeleton className="h-6 w-1/2" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-4">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    </div>
  );
}

// Data fetching is now done on the server and passed to client components
export default async function HomePage({
  params: { lang },
}: {
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(lang);
  // Fetch data on the server to pass down to client components
  const { tours, posts, sliders } = await getHomePageData();

  return (
    <div>
      <Suspense fallback={<HomePageSkeleton />}>
        <ClientHomePage 
          dictionary={dictionary} 
          lang={lang} 
          sliders={sliders} 
          posts={posts} 
          loading={false}
        />
        {/* Render FeaturedTours directly here, passing lang and tours */}
        <FeaturedTours tours={tours as Tour[]} dictionary={dictionary} lang={lang} />
      </Suspense>
    </div>
  );
}
