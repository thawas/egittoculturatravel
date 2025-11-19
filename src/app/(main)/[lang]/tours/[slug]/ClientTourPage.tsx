
'use client';
import Image from "next/image";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Locale } from "@/i18n-config";
import { useState, useEffect } from "react";
import { ItineraryItem, Tour } from "@/lib/definitions";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import OrderForm from "./_components/OrderForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import ReactMarkdown from 'react-markdown';

export default function ClientTourPage({ tour, dictionary, lang }: { tour: Tour, dictionary: any, lang: Locale }) {
  const { currency } = useCurrency();
  const [selectedImage, setSelectedImage] = useState<string>(tour.featuredImage || (tour.gallery && tour.gallery[0]) || '');
  const [isOrderFormOpen, setOrderFormOpen] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat(lang, {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(price);
  };
  
  const getDurationString = (days: number, nights: number) => {
    const dayString = days > 0 ? `${days} ${dictionary.tour.days}` : '';
    const nightString = nights > 0 ? `${nights} ${dictionary.tour.nights}` : '';
    
    if (dayString && nightString) {
      return `${dayString}, ${nightString}`;
    }
    return dayString || nightString;
  }
  
  const tourTitle = tour.title?.[lang] || tour.title?.['en'];
  const allImages = [tour.featuredImage, ...(tour.gallery || [])].filter(Boolean) as string[];
  const itinerary = (Array.isArray(tour.itinerary) ? tour.itinerary : []) as ItineraryItem[];

  const hasPrice = tour.price?.[currency] !== undefined && tour.price?.[currency] !== null;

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
             {hasPrice ? (
                <p>{dictionary.tour.price_prefix}: {formatPrice(tour.price[currency]!)}</p>
            ) : null}
          </div>

          <p className="text-lg text-muted-foreground">{getDurationString(tour.duration_days, tour.duration_nights)}</p>
          <div
            className="prose dark:prose-invert max-w-full"
          >
            <ReactMarkdown>{tour.description?.[lang] || ''}</ReactMarkdown>
          </div>

          {itinerary && itinerary.length > 0 && (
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
                            {day.title?.[lang] || day.title?.['en']}
                            </h4>
                            <div className="text-muted-foreground mt-1 prose dark:prose-invert max-w-full">
                               <ReactMarkdown>
                                {day.description?.[lang] || day.description?.['en'] || ''}
                               </ReactMarkdown>
                            </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}
          
          {hasMounted && (
            <Dialog open={isOrderFormOpen} onOpenChange={setOrderFormOpen}>
              <DialogTrigger asChild>
                  <Button size="lg" className="w-full text-lg">
                      {hasPrice ? dictionary.tour.book_tour : dictionary.tour.get_quote}
                  </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                      <DialogTitle>{hasPrice ? dictionary.tour.book_tour_title : dictionary.tour.get_quote_title}</DialogTitle>
                  </DialogHeader>
                  <OrderForm 
                      tourId={tour.id} 
                      tourName={tourTitle || ''} 
                      isQuoteRequest={!hasPrice}
                      onFormSubmit={() => setOrderFormOpen(false)} 
                      dictionary={dictionary}
                  />
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
    </div>
  );
}
