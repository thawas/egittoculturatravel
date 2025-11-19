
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
import { ItineraryItem, Tour } from "@/lib/definitions";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getDictionary } from "@/lib/get-dictionary";
import Link from "next/link";

export default function TourPage() {
  const params = useParams();
  const { currency } = useCurrency();
  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<Locale>('en');
  const [dictionary, setDictionary] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    const currentLang = (params.lang || 'en') as Locale;
    const currentSlug = (params.slug || '') as string;
    setLang(currentLang);

    const fetchTour = async () => {
      if (!currentSlug) return;
      setLoading(true);
      const [foundTour, dict] = await Promise.all([
          getTourBySlug(currentSlug),
          getDictionary(currentLang)
      ]);
      if (!foundTour) {
        notFound();
      }
      setTour(foundTour);
      setDictionary(dict);
      setSelectedImage(foundTour.featuredImage || (foundTour.gallery && foundTour.gallery[0]) || null);
      setLoading(false);
    };
    fetchTour();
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

  if (loading || !dictionary) {
    return (
        <div className="container mx-auto py-12 px-4 animate-pulse">
            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
                <div>
                    <div className="bg-muted h-[500px] rounded-lg mb-4"></div>
                    <div className="grid grid-cols-4 gap-2">
                        <div className="bg-muted h-24 rounded-md"></div>
                        <div className="bg-muted h-24 rounded-md"></div>
                        <div className="bg-muted h-24 rounded-md"></div>
                        <div className="bg-muted h-24 rounded-md"></div>
                    </div>
                </div>
                <div className="space-y-6">
                    <div className="bg-muted h-10 w-3/4 rounded"></div>
                    <div className="bg-muted h-8 w-1/4 rounded"></div>
                    <div className="bg-muted h-6 w-full rounded"></div>
                    <div className="bg-muted h-6 w-5/6 rounded"></div>
                    <div className="bg-muted h-6 w-full rounded"></div>
                    <div className="pt-8">
                        <div className="bg-muted h-12 w-full rounded"></div>
                    </div>
                </div>
            </div>
        </div>
    );
  }
  
  if (!tour) {
    return notFound();
  }
  
  const tourTitle = tour.title?.[lang] || tour.title?.['en'];
  const allImages = [tour.featuredImage, ...(tour.gallery || [])].filter(Boolean) as string[];
  const itinerary = (Array.isArray(tour.itinerary) ? tour.itinerary : []) as ItineraryItem[];

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <div>
          <div className="relative h-[400px] md:h-[500px] rounded-lg overflow-hidden mb-4 shadow-lg">
            {selectedImage && (
              <Image
                src={selectedImage}
                alt={tourTitle || 'Tour Image'}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            )}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {allImages.map((img, index) => (
              <button 
                key={index} 
                className={cn(
                  "relative h-24 rounded-md overflow-hidden shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
                  selectedImage === img && "ring-2 ring-primary ring-offset-2"
                )}
                onClick={() => setSelectedImage(img)}
                >
                <Image
                  src={img}
                  alt={`${tourTitle} - gallery image ${index + 1}`}
                  fill
                  sizes="15vw"
                  className="object-cover"
                />
                 {selectedImage !== img && <div className="absolute inset-0 bg-black/30 hover:bg-black/10 transition-colors" />}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <h1 className="text-3xl lg:text-4xl font-bold">{tourTitle}</h1>
          
          <div className="text-2xl font-semibold text-primary">
            {tour.price?.[currency] ? (
                <p>{dictionary.tour.price_prefix}: {formatPrice(tour.price[currency]!)}</p>
            ) : (
                <Button asChild variant="secondary" size="lg" className="text-lg">
                    <Link href={`/${lang}/contact`}>{dictionary.tour.get_quote}</Link>
                </Button>
            )}
          </div>

          <p className="text-lg text-muted-foreground">{getDurationString(tour.duration_days, tour.duration_nights)}</p>
          <div
            className="prose dark:prose-invert max-w-full"
            dangerouslySetInnerHTML={{ __html: tour.description?.[lang]?.replace(/\\n/g, '<br />') || '' }}
          />

          {itinerary && itinerary.length > 0 && (
            <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-xl font-medium">
                  Daily Itinerary
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-6 pl-2 border-l-2 border-primary/20 ml-1">
                    {itinerary.sort((a,b) => a.day - b.day).map((day) => (
                      <div key={day.day} className="relative">
                         <div className="absolute -left-[1.2rem] top-1 h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                            {day.day}
                        </div>
                        <div className="ml-4">
                            <h4 className="font-semibold text-lg">
                            {day.title?.[lang] || day.title?.['en']}
                            </h4>
                            <p className="text-muted-foreground mt-1">
                            {day.description?.[lang as keyof typeof day.description] || day.description?.['en']}
                            </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}

          <Button size="lg" className="w-full text-lg">{dictionary.tour.book_tour}</Button>
        </div>
      </div>
    </div>
  );
}
