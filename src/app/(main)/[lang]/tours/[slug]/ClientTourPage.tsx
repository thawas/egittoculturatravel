

'use client';
import Image from "next/image";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Locale, i18n } from "@/i18n-config";
import { useState, useEffect } from "react";
import { ItineraryItem, Tour } from "@/lib/definitions";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import OrderForm from "./_components/OrderForm";
import { Card, CardContent } from "@/components/ui/card";
import ReactMarkdown from 'react-markdown';
import { toast } from "@/hooks/use-toast";
import { Check, X } from "lucide-react";

export default function ClientTourPage({ tour, dictionary, lang }: { tour: Tour, dictionary: any, lang: Locale }) {
  const { getFormattedPrice } = useCurrency();
  const [selectedImage, setSelectedImage] = useState<string>(tour.imageUrl || (tour.gallery && tour.gallery[0]) || '');
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const priceInfo = hasMounted ? getFormattedPrice(tour.price as number) : { price: null, hasPrice: false };

  const getDurationString = (days: number, nights: number) => {
    const dayString = days > 0 ? `${days} ${dictionary.tour.days}` : '';
    const nightString = nights > 0 ? `${nights} ${dictionary.tour.nights}` : '';
    
    if (dayString && nightString) {
      return `${dayString}, ${nightString}`;
    }
    return dayString || nightString;
  }
  
  const tourTitle = tour.title?.[lang] || tour.title?.[i18n.defaultLocale];
  const tourDescription = tour.description?.[lang] || tour.description?.[i18n.defaultLocale] || '';
  const allImages = [tour.imageUrl, ...(tour.gallery || [])].filter(Boolean) as string[];
  
  let itinerary: ItineraryItem[] = [];
  if (tour.itinerary) {
      try {
        const parsed = typeof tour.itinerary === 'string' ? JSON.parse(tour.itinerary) : tour.itinerary;
        if (Array.isArray(parsed)) {
            itinerary = parsed;
        }
      } catch (e) {
          console.error("Failed to parse itinerary JSON:", e);
      }
  }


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
          
          <div className="text-2xl font-semibold text-primary min-h-[32px]">
             {hasMounted && (priceInfo.price ? (
                <p>{dictionary.tour.price_prefix}: {priceInfo.price}</p>
            ) : <p>{dictionary.tour.get_quote}</p>)}
          </div>

          <p className="text-lg text-muted-foreground">{getDurationString(tour.duration_days, tour.duration_nights)}</p>
          <div
            className="prose dark:prose-invert max-w-full"
          >
            <ReactMarkdown>{tourDescription}</ReactMarkdown>
          </div>

        </div>
      </div>
      
      {tour.categoryIds && tour.categoryIds.length > 0 && (
          <div className="mt-8">
              <h3 className="text-xl font-semibold mb-2">Categories</h3>
              <div className="flex flex-wrap gap-2">
                  {tour.categoryIds.map(cat => (
                      <span key={cat} className="bg-secondary text-secondary-foreground text-sm font-medium me-2 px-2.5 py-0.5 rounded">
                          {cat}
                      </span>
                  ))}
              </div>
          </div>
      )}
      
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h3 className="text-xl font-semibold mb-4">What's Included</h3>
          <ul className="space-y-2">
            {(tour.included || []).map((item, index) => (
              <li key={index} className="flex items-start">
                <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0 mt-1" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
           <h3 className="text-xl font-semibold mb-4">What's Not Included</h3>
           <ul className="space-y-2">
            {(tour.notIncluded || []).map((item, index) => (
              <li key={index} className="flex items-start">
                <X className="h-5 w-5 mr-2 text-red-500 flex-shrink-0 mt-1" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>


      {itinerary && itinerary.length > 0 && (
        <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Daily Itinerary</h2>
            <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-xl font-medium">
                  {dictionary.tour.daily_itinerary || 'Daily Itinerary'}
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
                            {day.title?.[lang] || day.title?.[i18n.defaultLocale]}
                            </h4>
                            <div className="text-muted-foreground mt-1 prose dark:prose-invert max-w-full">
                               <ReactMarkdown>
                                {day.description?.[lang] || day.description?.[i18n.defaultLocale] || ''}
                               </ReactMarkdown>
                            </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
        </div>
      )}
      
      {hasMounted && (
        <Card className="mt-12">
            <CardContent className="p-6">
                 <h2 className="text-2xl font-bold mb-4">{priceInfo.hasPrice ? dictionary.tour.book_tour_title : dictionary.tour.get_quote_title}</h2>
                 <OrderForm 
                    tourId={tour.id} 
                    tourName={tourTitle || ''} 
                    isQuoteRequest={!priceInfo.hasPrice}
                    onFormSubmit={() => toast({ title: "Request Sent!", description: "We'll get back to you shortly."})}
                    dictionary={dictionary}
                />
            </CardContent>
        </Card>
      )}
    </div>
  );
}
