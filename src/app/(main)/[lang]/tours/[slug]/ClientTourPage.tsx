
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
import { Category, ItineraryItem, Tour } from "@/lib/definitions";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import OrderForm from "./_components/OrderForm";
import { Card, CardContent } from "@/components/ui/card";
import ReactMarkdown from 'react-markdown';
import { toast } from "@/hooks/use-toast";
import { Check, X } from "lucide-react";
import { useParams } from "next/navigation";
import { getTourBySlugClient, getCategoriesClient } from "@/lib/client-data";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import SocialShareButtons from "@/components/SocialShareButtons";

function TourPageSkeleton() {
    return (
        <div className="container mx-auto py-12 px-4">
            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
                <div>
                    <Skeleton className="h-[400px] md:h-[500px] rounded-lg mb-4" />
                    <div className="grid grid-cols-4 gap-2">
                        <Skeleton className="h-24 rounded-md" />
                        <Skeleton className="h-24 rounded-md" />
                        <Skeleton className="h-24 rounded-md" />
                        <Skeleton className="h-24 rounded-md" />
                    </div>
                </div>
                <div className="space-y-6">
                    <Skeleton className="h-10 w-3/4" />
                    <Skeleton className="h-8 w-1/4" />
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-24 w-full" />
                </div>
            </div>
            <div className="mt-12">
                 <Skeleton className="h-96 w-full" />
            </div>
        </div>
    );
}


export default function ClientTourPage({ dictionary }: { dictionary: any }) {
  const params = useParams();
  const lang = params.lang as Locale;
  const slug = params.slug as string;

  const [tour, setTour] = useState<Tour | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { getFormattedPrice } = useCurrency();
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState('');

  const scrollToOrderForm = () => {
    document.getElementById('order-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const fetchTourData = async () => {
        if (!slug) {
            setError("Tour slug is missing.");
            setLoading(false);
            return;
        };
        setLoading(true);
        try {
            const [tourData, categoriesData] = await Promise.all([
                getTourBySlugClient(slug),
                getCategoriesClient()
            ]);

            if (!tourData) {
                setError("Tour not found.");
            } else {
                setTour(tourData);
                setCategories(categoriesData);
                setSelectedImage(tourData.imageUrl || (tourData.gallery && tourData.gallery[0]) || '');
                setShareUrl(window.location.href);
                setError(null);
            }
        } catch (e) {
            console.error("Failed to fetch tour:", e);
            setError("Failed to load tour details.");
        } finally {
            setLoading(false);
        }
    };
    fetchTourData();
  }, [slug]);
  
  if (loading) {
    return <TourPageSkeleton />;
  }

  if (error) {
      return (
          <div className="container mx-auto py-20 text-center">
              <h2 className="text-2xl font-bold mb-4">Error</h2>
              <p className="text-muted-foreground mb-8">{error}</p>
              <Button asChild>
                  <Link href={`/${lang}/tours`}>Back to Tours</Link>
              </Button>
          </div>
      );
  }

  if (!tour) {
    return <TourPageSkeleton />;
  }

  const priceInfo = getFormattedPrice(tour.price, tour.priceCurrency);
  const tourTitle = tour.title?.[lang] || tour.title?.['en'] || '';
  const tourDescription = tour.description?.[lang] || tour.description?.['en'] || '';

  const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": tourTitle,
      "description": tourDescription,
      "image": tour.imageUrl,
      "sku": tour.id,
      "offers": {
          "@type": "Offer",
          "url": shareUrl,
          "priceCurrency": tour.priceCurrency || 'USD',
          "price": tour.price,
          "availability": "https://schema.org/InStock"
      }
  };

  const getDurationString = (days: number, nights: number) => {
    const dayString = days > 0 ? `${days} ${dictionary.tour.days}` : '';
    const nightString = nights > 0 ? `${nights} ${dictionary.tour.nights}` : '';
    
    if (dayString && nightString) {
      return `${dayString}, ${nightString}`;
    }
    return dayString || nightString;
  }
  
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
  
  const includedItems = Array.isArray(tour.included) ? tour.included : (typeof tour.included === 'string' ? tour.included.split('\n').filter(s => s.trim() !== '') : []);
  const notIncludedItems = Array.isArray(tour.notIncluded) ? tour.notIncluded : (typeof tour.notIncluded === 'string' ? tour.notIncluded.split('\n').filter(s => s.trim() !== '') : []);


  const tourCategories = tour.categoryIds
    ? tour.categoryIds
        .map(id => {
            const cat = categories.find(c => c.id === id);
            return cat ? { ...cat, slug: cat.slug?.[lang] || cat.slug?.['en'] } : null;
        })
        .filter((c): c is Category => !!c)
    : [];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container mx-auto py-12 px-4">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          <div>
            <div className="relative h-[400px] md:h-[500px] rounded-lg overflow-hidden mb-4 shadow-lg">
              {selectedImage && (
                <Image
                  src={selectedImage}
                  alt={tourTitle || 'Tour Image'}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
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
              {priceInfo.price ? (
                  <p>{dictionary.tour.price_prefix}: {priceInfo.price}</p>
              ) : <p>{dictionary.tour.get_quote}</p>}
            </div>

            <p className="text-lg text-muted-foreground">{getDurationString(tour.duration_days, tour.duration_nights)}</p>
            
            <SocialShareButtons shareUrl={shareUrl} title={tourTitle} />

            <div
              className="prose dark:prose-invert max-w-full"
            >
              <ReactMarkdown>{tourDescription}</ReactMarkdown>
            </div>
            
            <Button size="lg" onClick={scrollToOrderForm}>
                {dictionary.tour.book_tour_title}
            </Button>

          </div>
        </div>
        
        {tourCategories.length > 0 && (
            <div className="mt-8">
                <h3 className="text-xl font-semibold mb-2">Categories</h3>
                <div className="flex flex-wrap gap-2">
                    {tourCategories.map(cat => (
                        <Link key={cat.id} href={`/${lang}/tours?category=${cat.slug}`}>
                          <span className="bg-secondary text-secondary-foreground text-sm font-medium me-2 px-2.5 py-0.5 rounded hover:bg-secondary/80 transition-colors">
                            {cat.name?.[lang] || cat.name?.['en']}
                          </span>
                        </Link>
                    ))}
                </div>
            </div>
        )}
        
        {itinerary && itinerary.length > 0 && (
          <div className="mt-12">
              <h2 className="text-2xl font-bold mb-6">Daily Itinerary</h2>
              <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                {itinerary.sort((a,b) => a.day - b.day).map((day, index) => (
                  <AccordionItem value={`item-${index}`} key={day.day}>
                    <AccordionTrigger className="text-xl font-bold hover:no-underline">
                      <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                              {day.day}
                          </span>
                          <span>{day.title?.[lang] || day.title?.['en']}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pl-16 pt-4">
                      <div className="prose dark:prose-invert max-w-full">
                          <ReactMarkdown>
                            {day.description?.[lang] || day.description?.['en'] || ''}
                          </ReactMarkdown>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
          </div>
        )}
        
        {(includedItems.length > 0 || notIncludedItems.length > 0) && (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
              {includedItems.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold mb-4">What's Included</h3>
                  <ul className="space-y-2">
                    {includedItems.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {notIncludedItems.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold mb-4">What's Not Included</h3>
                  <ul className="space-y-2">
                    {notIncludedItems.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <X className="h-5 w-5 mr-2 text-red-500 flex-shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
        )}

        <Card id="order-form" className="mt-12">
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
      </div>
    </>
  );
}
