
'use client';
import Link from "next/link";
import { getTours } from "@/lib/data";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Locale, i18n } from "@/i18n-config";
import { Tour } from "@/lib/definitions";
import { useEffect, useState }from "react";
import { useCurrency } from "@/context/CurrencyContext";
import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/get-dictionary";
import { Button } from "@/components/ui/button";

export default function ToursPage() {
  const params = useParams();
  const { currency } = useCurrency();
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<Locale>('en');
  const [dictionary, setDictionary] = useState<any>(null);

  useEffect(() => {
    const currentLang = (params.lang || 'en') as Locale;
    setLang(currentLang);
    const fetchTours = async () => {
      setLoading(true);
      const [allTours, dict] = await Promise.all([getTours(), getDictionary(currentLang)]);
      setTours(allTours);
      setDictionary(dict);
      setLoading(false);
    };
    fetchTours();
  }, [params]);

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

  return (
    <div className="container mx-auto py-12 px-4">
        <h1 className="text-4xl font-bold text-center mb-12">Explore Our Tours</h1>
        {loading || !dictionary ? (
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
                        priority={index < 3}
                      />
                    </div>
                    <CardContent className="p-4 flex-grow flex flex-col">
                      <CardTitle className="text-xl font-semibold mb-2 h-16">{tourTitle}</CardTitle>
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
  );
}
