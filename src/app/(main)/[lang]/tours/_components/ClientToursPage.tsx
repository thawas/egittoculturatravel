
'use client';
import Link from "next/link";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Locale, i18n } from "@/i18n-config";
import { Tour } from "@/lib/definitions";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { firestore } from '@/firebase/client';
import { collection, getDocs, query, DocumentSnapshot } from 'firebase/firestore';

function mapDocToData<T>(doc: DocumentSnapshot): T {
  const data = doc.data();
  const id = doc.id;
  return { ...data, id } as T;
}


export default function ClientToursPage({ dictionary, lang }: { dictionary: any, lang: Locale }) {
  const { getFormattedPrice } = useCurrency();
  const [hasMounted, setHasMounted] = useState(false);
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setHasMounted(true);
    const fetchTours = async () => {
      setLoading(true);
      try {
        const toursQuery = query(collection(firestore, 'tours'));
        const snapshot = await getDocs(toursQuery);
        console.log("[ClientToursPage] Fetched tours snapshot:", snapshot.docs.length, "docs");
        const mappedTours = snapshot.docs.map(doc => mapDocToData<Tour>(doc));
        console.log("[ClientToursPage] Mapped tours data:", mappedTours);
        setTours(mappedTours);
      } catch (error) {
        console.error("Failed to fetch tours:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTours();
  }, []);
  
  const getDurationString = (days: number, nights: number) => {
    const dayString = days > 0 ? `${days} ${dictionary.tour.days}` : '';
    const nightString = nights > 0 ? `${nights} ${dictionary.tour.nights}` : '';
    
    if (dayString && nightString) {
      return `${dayString}, ${nightString}`;
    }
    return dayString || nightString;
  }

  return (
    <div className="container mx-auto py-12 px-4">
        <h1 className="text-4xl font-bold text-center mb-12">{dictionary.navigation.tours}</h1>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="h-64 w-full rounded-t-lg" />
                <div className="p-4 border border-t-0 rounded-b-lg">
                  <Skeleton className="h-6 w-3/4 mb-2 rounded" />
                  <Skeleton className="h-4 w-1/2 mb-4 rounded" />
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-8 w-24 rounded" />
                    <Skeleton className="h-10 w-28 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tours.map((tour, index) => {
              const tourTitle = tour.title?.[lang] || tour.title?.[i18n.defaultLocale];
              const tourSlug = tour.slug?.[lang] || tour.slug?.[i18n.defaultLocale];
              if (!tourSlug) return null;
              const linkHref = `/${lang}/tours/${tourSlug}`;
              const priceInfo = hasMounted ? getFormattedPrice(tour.price) : { price: null, hasPrice: false };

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
                        {hasMounted ? (
                          priceInfo.price ? (
                            <p className="text-lg font-bold text-primary">{dictionary.tour.price_prefix}: {priceInfo.price}</p>
                          ) : (
                           <div></div> // Placeholder for alignment
                          )
                        ) : (
                           <Skeleton className="h-6 w-24" />
                        )}
                        <Button asChild>
                            <Link href={linkHref}>{dictionary.tour.view_details}</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
              )
            })}
          </div>
        )}
      </div>
  );
}
