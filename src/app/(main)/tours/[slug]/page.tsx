

import { getTourBySlug, getTours } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Clock, Tag, Check, X } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import BookingForm from '@/components/BookingForm';
import { Tour } from '@/lib/types';
import { renderMarkdown } from '@/lib/utils';
import { i18n } from '@/i18n-config';

type TourDetailPageProps = {
  params: {
    slug: string;
  };
};

// This function generates static paths for all tours at build time.
export async function generateStaticParams() {
  const tours = await getTours();
  // We need to generate params for each language and each tour slug.
  return i18n.locales.flatMap(lang => 
    tours.map(tour => ({
      lang,
      slug: tour.slug,
    }))
  );
}

// This function generates metadata for the page.
export async function generateMetadata({ params }: TourDetailPageProps) {
  const tour = await getTourBySlug(params.slug);

  if (!tour) {
    return {
      title: 'Tour Not Found',
    };
  }

  // Use the tour's meta title if available, otherwise use the main title.
  const title = typeof tour.metaTitle === 'string' && tour.metaTitle ? tour.metaTitle : (typeof tour.title === 'string' ? tour.title : tour.title.en);
  // Use the tour's meta description if available, otherwise use a substring of the main description.
  const description = typeof tour.metaDescription === 'string' && tour.metaDescription ? tour.metaDescription : (typeof tour.description === 'string' ? tour.description.substring(0, 160) : '');

  return {
    title: `${title} | EgittoCultura`,
    description,
  };
}

export default async function TourDetailPage({ params }: TourDetailPageProps) {
  const tour: Tour | undefined = await getTourBySlug(params.slug);

  if (!tour) {
    notFound();
  }
  
  // Safely parse the itinerary
  let itineraryItems = [];
  try {
      if (tour.itinerary && typeof tour.itinerary === 'string' && tour.itinerary.trim().startsWith('[')) {
          itineraryItems = JSON.parse(tour.itinerary);
      }
  } catch (error) {
      console.error("Failed to parse itinerary JSON:", error);
  }

  const descriptionHtml = renderMarkdown(typeof tour.description === 'string' ? tour.description : tour.description.en);


  // Use a simple check for gallery images, defaulting to imageUrl
  const galleryImages = tour.gallery && tour.gallery.length > 0 ? tour.gallery : [tour.imageUrl];


  return (
    <div className="bg-background">
      {/* Gallery Carousel */}
      <div className="container mx-auto px-4 py-8">
        <Carousel className="w-full">
            <CarouselContent>
                {galleryImages.map((src, index) => (
                    <CarouselItem key={index}>
                        <div className="relative h-[60vh] min-h-[400px] w-full overflow-hidden rounded-lg shadow-lg">
                        <Image
                            src={src}
                            alt={`${typeof tour.title === 'string' ? tour.title : tour.title.en} gallery image ${index + 1}`}
                            fill
                            className="object-cover"
                            sizes="100vw"
                            priority={index === 0}
                            loading={index === 0 ? 'eager' : 'lazy'}
                            data-ai-hint="egypt tour destination"
                        />
                        </div>
                    </CarouselItem>
                ))}
            </CarouselContent>
            {galleryImages.length > 1 && (
                <>
                    <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10" />
                    <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10" />
                </>
            )}
        </Carousel>
      </div>

      <div className="container mx-auto px-4 pb-16">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <h1 className="mb-4 text-4xl font-bold tracking-tight">{typeof tour.title === 'string' ? tour.title : tour.title.en}</h1>
            <div className="flex items-center gap-8 mb-8 text-muted-foreground">
                <div className="flex items-center gap-3">
                    <Clock className="h-6 w-6 text-accent"/>
                    <span className="text-lg">{tour.duration}</span>
                </div>
                 <div className="flex items-center gap-3">
                    <Tag className="h-6 w-6 text-accent"/>
                    <span className="text-lg">From ${tour.price.toLocaleString()}</span>
                </div>
            </div>
            <div className="prose prose-lg dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: descriptionHtml || '' }} />


            <h2 className="mt-12 mb-4 text-3xl font-semibold">Daily Itinerary</h2>
            <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
              {Array.isArray(itineraryItems) && itineraryItems.map((item, index) => {
                const dayTitle = typeof item.title === 'string' ? item.title : item.title.en;
                const dayDescriptionHtml = renderMarkdown(typeof item.description === 'string' ? item.description : item.description.en);

                return (
                    <AccordionItem value={`item-${index}`} key={item.day}>
                      <AccordionTrigger className="text-xl font-semibold">Day {item.day}: {dayTitle}</AccordionTrigger>
                      <AccordionContent className="prose dark:prose-invert max-w-none text-base text-muted-foreground pt-2">
                        <div dangerouslySetInnerHTML={{ __html: dayDescriptionHtml || '' }} />
                      </AccordionContent>
                    </AccordionItem>
                )
              })}
            </Accordion>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <h2 className="text-2xl font-semibold mb-6">Book This Adventure</h2>
                 {/* Included/Not Included sections are removed as they are not in the backend.json schema */}
                <BookingForm tourName={typeof tour.title === 'string' ? tour.title : tour.title.en} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
