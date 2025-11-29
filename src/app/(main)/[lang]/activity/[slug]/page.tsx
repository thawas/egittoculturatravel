
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

import { Locale } from '@/i18n-config';
import { Category, Tour } from '@/lib/definitions';
import { getCategoriesClient, getToursClient } from '@/lib/client-data';
import { useDictionary } from '@/context/DictionaryContext';

import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCurrency } from '@/context/CurrencyContext';
import { Button } from '@/components/ui/button';
import { Calendar, Clock } from 'lucide-react';

function ActivityPageSkeleton() {
  return (
    <div className="container mx-auto py-12 px-4">
      <Skeleton className="h-96 w-full rounded-lg mb-8" />
      <Skeleton className="h-10 w-1/3 mb-4" />
      <Skeleton className="h-6 w-2/3 mb-8" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[...Array(3)].map((_, i) => (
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
  );
}

export default function ActivityPage() {
  const params = useParams();
  const { dictionary } = useDictionary();
  const { getFormattedPrice } = useCurrency();
  const lang = params.lang as Locale;
  const slug = params.slug as string;

  const [category, setCategory] = useState<Category | null>(null);
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!slug || !lang) return;

      setLoading(true);
      try {
        const [allCategories, allTours] = await Promise.all([
          getCategoriesClient(),
          getToursClient(),
        ]);

        const currentCategory = allCategories.find(
          c => c.slug?.[lang] === slug || c.slug?.['en'] === slug
        );

        if (currentCategory) {
          setCategory(currentCategory);
          const relatedTours = allTours.filter(tour =>
            tour.categoryIds?.includes(currentCategory.id)
          );
          setTours(relatedTours);
        } else {
          // If category not found, it will trigger the notFound() call below
          setCategory(null);
        }
      } catch (error) {
        console.error("Failed to fetch activity data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug, lang]);

  if (loading || !dictionary) {
    return <ActivityPageSkeleton />;
  }

  if (!category) {
    notFound();
    return null; // notFound() throws an error, but this satisfies TypeScript
  }

  const categoryName = category.name[lang] || category.name['en'] || '';
  const categoryDescription = category.description?.[lang] || category.description?.['en'] || '';
  const categoryImage = category.imageUrl || `https://picsum.photos/seed/${category.id}/1200/400`;

  return (
    <div>
      <div className="relative h-96 bg-muted">
        <Image
          src={categoryImage}
          alt={categoryName}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center text-white p-4">
          <h1 className="text-4xl md:text-5xl font-bold">{categoryName}</h1>
          {categoryDescription && <p className="mt-4 text-lg max-w-3xl">{categoryDescription}</p>}
        </div>
      </div>
      <div className="container mx-auto py-12 px-4">
        {tours.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tours.map(tour => {
              const priceInfo = getFormattedPrice(tour.price, tour.priceCurrency);
              const tourTitle = tour.title?.[lang] || tour.title?.['en'] || '';
              const tourSlug = tour.slug?.[lang] || tour.slug?.['en'];

              if (!tourSlug) return null;

              return (
                <Card key={tour.id} className="overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300 flex flex-col">
                  <CardHeader className="p-0">
                    <Link href={`/${lang}/tours/${tourSlug}`} className="block relative h-60 w-full">
                      <Image
                        src={tour.imageUrl || `https://picsum.photos/seed/${tour.id}/600/400`}
                        alt={tourTitle}
                        fill
                        className="object-cover"
                      />
                    </Link>
                  </CardHeader>
                  <CardContent className="p-6 flex-grow flex flex-col">
                    <Link href={`/${lang}/tours/${tourSlug}`}>
                      <CardTitle className="text-xl mb-3 hover:text-primary transition-colors">{tourTitle}</CardTitle>
                    </Link>
                    <div className="flex items-center text-muted-foreground text-sm space-x-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-accent" />
                        <span>{tour.duration_days} {dictionary.tour.days}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-accent" />
                        <span>{tour.duration_nights} {dictionary.tour.nights}</span>
                      </div>
                    </div>
                    <div className="mt-auto pt-4 flex justify-between items-center">
                        {priceInfo.hasPrice ? (
                            <p className="text-xl font-bold text-primary">{priceInfo.price}</p>
                        ) : (
                            <p className="text-sm font-semibold text-secondary-foreground">{dictionary.tour.get_quote}</p>
                        )}
                        <Button asChild variant="outline">
                            <Link href={`/${lang}/tours/${tourSlug}`}>{dictionary.tour.view_details}</Link>
                        </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <h2 className="text-2xl font-semibold">No Tours Available</h2>
            <p className="text-muted-foreground mt-2">There are currently no tours listed under this activity. Please check back soon!</p>
            <Button asChild variant="default" className="mt-6">
                <Link href={`/${lang}/tours`}>View All Tours</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
