'use client';
import { getTourBySlug } from "@/lib/data";
import { notFound, useParams } from "next/navigation";
import Image from "next/image";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Locale } from "@/i18n-config";
import { useEffect, useState } from "react";
import { Tour } from "@/lib/definitions";
import { useCurrency } from "@/context/CurrencyContext";

export default function TourPage() {
  const params = useParams();
  const { currency } = useCurrency();
  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<Locale>('en');
  const [slug, setSlug] = useState<string>('');

  useEffect(() => {
    const currentLang = (params.lang || 'en') as Locale;
    const currentSlug = (params.slug || '') as string;
    setLang(currentLang);
    setSlug(currentSlug);

    const fetchTour = async () => {
      if (!currentSlug) return;
      setLoading(true);
      const foundTour = await getTourBySlug(currentSlug);
      if (!foundTour) {
        notFound();
      }
      setTour(foundTour);
      setLoading(false);
    };
    fetchTour();
  }, [params]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(price);
  };

  if (loading) {
    return <div className="container mx-auto py-12">Loading...</div>;
  }
  
  if (!tour) {
    return notFound();
  }

  return (
    <div className="container mx-auto py-12">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <div>
          <div className="relative h-[400px] md:h-[500px] rounded-lg overflow-hidden mb-4">
            <Image
              src={tour.featuredImage || 'https://picsum.photos/seed/1/800/600'}
              alt={tour.title?.[lang] || 'Tour Image'}
              fill
              className="object-cover"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {tour.gallery?.slice(0, 3).map((img, index) => (
              <div key={index} className="relative h-24 rounded-md overflow-hidden">
                <Image
                  src={img}
                  alt={`${tour.title?.[lang] || 'Tour'} - gallery image ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <h1 className="text-3xl lg:text-4xl font-bold">{tour.title?.[lang]}</h1>
          <p className="text-2xl font-semibold text-primary">{tour.price?.[currency] ? formatPrice(tour.price[currency]!) : 'Price not available'}</p>
          <p className="text-lg text-muted-foreground">{tour.duration}</p>
          <div
            className="prose dark:prose-invert max-w-full"
            dangerouslySetInnerHTML={{ __html: tour.description?.[lang]?.replace(/\n/g, '<br />') || '' }}
          />

          {tour.itinerary && tour.itinerary.length > 0 && (
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-lg font-medium">
                  Itinerary
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4">
                    {tour.itinerary.map((day) => (
                      <div key={day.day}>
                        <h4 className="font-semibold">
                          Day {day.day}: {day.title?.[lang]}
                        </h4>
                        <p className="text-muted-foreground">
                          {day.description?.[lang]}
                        </p>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}
        </div>
      </div>
    </div>
  );
}
