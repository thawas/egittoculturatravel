

'use client';
import Link from "next/link";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Locale } from "@/i18n-config";
import { Tour, Category } from "@/lib/definitions";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getToursClient, getCategoriesClient } from "@/lib/client-data";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import TourFilters from "./TourFilters";

function ToursPageSkeleton() {
    return (
         <div className="container mx-auto py-12 px-4">
             <Skeleton className="h-10 w-1/3 mx-auto mb-12" />
              <div className="grid md:grid-cols-[280px_1fr] gap-8">
                <div className="space-y-6">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Card key={i} className="overflow-hidden h-full flex flex-col">
                            <Skeleton className="h-64 w-full" />
                            <CardContent className="p-4 flex-grow flex flex-col">
                                <Skeleton className="h-6 w-3/4 mb-2" />
                                <Skeleton className="h-4 w-1/2 mb-4" />
                                <div className="mt-auto pt-4 flex justify-between items-center">
                                    <Skeleton className="h-6 w-24" />
                                    <Skeleton className="h-10 w-28" />
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                 </div>
              </div>
         </div>
    )
}

export default function ClientToursPage({ dictionary }: { dictionary: any }) {
  const { getFormattedPrice } = useCurrency();
  const [tours, setTours] = useState<Tour[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lang = pathname.split('/')[1] as Locale;

  useEffect(() => {
    const fetchToursData = async () => {
        setLoading(true);
        const [tourData, categoryData] = await Promise.all([
          getToursClient(),
          getCategoriesClient()
        ]);
        setTours(tourData);
        setCategories(categoryData);
        setLoading(false);
    }
    fetchToursData();
  }, []); 

  const getDurationString = (days: number, nights: number) => {
    const dayString = days > 0 ? `${days} ${dictionary.tour.days}` : '';
    const nightString = nights > 0 ? `${nights} ${dictionary.tour.nights}` : '';
    
    if (dayString && nightString) {
      return `${dayString}, ${nightString}`;
    }
    return dayString || nightString;
  }

  if (loading) {
      return <ToursPageSkeleton />
  }

  return (
    <div className="container mx-auto py-12 px-4">
        <pre className="bg-muted text-muted-foreground p-4 rounded-md mb-8 overflow-auto">
            {JSON.stringify({
                message: "Debugging Tour Data on Tours Page",
                tourCount: tours.length,
                tours: tours.map(t => ({id: t.id, title: t.title.en, isPublished: t.isPublished}))
            }, null, 2)}
        </pre>
        <h1 className="text-4xl font-bold text-center mb-12">{dictionary.navigation.tours}</h1>
        <div className="grid md:grid-cols-1 gap-8">
            <main>
                {tours.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {tours.map((tour, index) => {
                    const tourTitle = tour.title?.[lang] || tour.title?.['en'] || '';
                    const tourSlug = tour.slug;
                    if (!tourSlug) return null;
                    const linkHref = `/${lang}/tours/${tourSlug}`;
                    const priceInfo = getFormattedPrice(tour.price);

                    return (
                        <Card key={tour.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-300 h-full flex flex-col">
                            <Link href={linkHref}>
                                <div className="relative h-64 w-full">
                                <Image
                                    src={tour.imageUrl || `https://picsum.photos/seed/${tour.id}/600/400`}
                                    alt={tourTitle || 'Tour image'}
                                    fill
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                    className="object-cover"
                                    priority={index < 3}
                                />
                                </div>
                            </Link>
                            <CardContent className="p-4 flex-grow flex flex-col">
                            <Link href={linkHref}>
                                <CardTitle className="text-xl font-semibold mb-2 h-16 hover:text-primary transition-colors">{tourTitle}</CardTitle>
                            </Link>
                            <p className="text-muted-foreground">{getDurationString(tour.duration_days, tour.duration_nights)}</p>
                            <div className="mt-auto pt-4 flex justify-between items-center min-h-[36px]">
                                {
                                priceInfo.price ? (
                                    <p className="text-lg font-bold text-primary">{dictionary.tour.price_prefix}: {priceInfo.price}</p>
                                ) : (
                                <div></div> // Placeholder for alignment
                                )
                                }
                                <Button asChild>
                                    <Link href={linkHref}>{dictionary.tour.view_details}</Link>
                                </Button>
                            </div>
                            </CardContent>
                        </Card>
                    )
                    })}
                </div>
                ) : (
                <div className="flex flex-col items-center justify-center h-full text-center bg-muted/50 p-8 rounded-lg">
                    <h3 className="text-xl font-semibold">No tours found</h3>
                    <p className="text-muted-foreground mt-2">There are currently no tours available. Please check back later.</p>
                </div>
                )}
            </main>
        </div>
      </div>
  );
}
