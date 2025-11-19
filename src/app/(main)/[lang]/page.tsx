
'use client';
import Link from "next/link";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Locale, i18n } from "@/i18n-config";
import { Tour } from "@/lib/definitions";
import { useCurrency } from "@/context/CurrencyContext";
import { useParams } from "next/navigation";
import { Slider } from "@/components/Slider";
import { Button } from "@/components/ui/button";
import React from "react";

export default function Home({ tours, dictionary }: { tours: Tour[], dictionary: any }) {
  const params = useParams();
  const { currency } = useCurrency();
  const lang = (params.lang || i18n.defaultLocale) as Locale;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat(lang, {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(price);
  };
  
  const getDurationString = (days: number, nights: number) => {
    const dayString = days > 0 ? `${days} day${days > 1 ? 's' : ''}` : '';
    const nightString = nights > 0 ? `${nights} night${nights > 1 ? 's' : ''}` : '';
    
    if (dayString && nightString) {
      return `${dayString}, ${nightString}`;
    }
    return dayString || nightString;
  }

  const truncateDescription = (text: string, maxLength: number) => {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, text.lastIndexOf(' ', maxLength)) + '...';
  }

  return (
    <>
      <Slider dictionary={dictionary} />
      <div className="container mx-auto py-12 px-4">
        <h1 className="text-3xl font-bold mb-8 text-center">{dictionary.tour.popular_tours}</h1>
        {!dictionary || !tours ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-muted h-64 w-full rounded-t-lg"></div>
                <div className="p-4 border border-t-0 rounded-b-lg">
                  <div className="bg-muted h-6 w-3/4 mb-2 rounded"></div>
                  <div className="bg-muted h-4 w-1/2 mb-4 rounded"></div>
                  <div className="bg-muted h-8 w-1/4 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tours.map((tour, index) => {
              const tourSlug = tour.slug || '#';
              const tourTitle = tour.title?.[lang] || tour.title?.[i18n.defaultLocale];
              const tourDescription = tour.description?.[lang] || tour.description?.[i18n.defaultLocale] || '';
              const linkHref = tourSlug === '#' ? '#' : `/${lang}/tours/${tourSlug}`;

              return (
                <Link href={linkHref} key={tour.id}>
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 h-full flex flex-col">
                    <div className="relative h-64 w-full">
                      <Image
                        src={tour.featuredImage || `https://picsum.photos/seed/${tour.id}/600/400`}
                        alt={tourTitle || 'Tour image'}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover"
                        priority={index === 0}
                      />
                    </div>
                    <CardContent className="p-4 flex-grow flex flex-col">
                      <CardTitle className="text-xl font-semibold mb-2 h-16">{tourTitle}</CardTitle>
                      <p className="text-sm text-muted-foreground mb-3 flex-grow">{truncateDescription(tourDescription, 100)}</p>
                      <p className="text-muted-foreground">{getDurationString(tour.duration_days, tour.duration_nights)}</p>
                       <div className="mt-auto pt-2">
                        {tour.price?.[currency] ? (
                            <p className="text-lg font-bold">{dictionary.tour.price_prefix}: {formatPrice(tour.price[currency]!)}</p>
                        ) : (
                            <Button asChild variant="secondary" className="w-full">
                                <Link href={`/${lang}/contact`}>{dictionary.tour.get_quote}</Link>
                            </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </>
  );
}

