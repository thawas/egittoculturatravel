
import { getTourBySlug, getTours } from '@/lib/data';
import { getDictionary } from '@/get-dictionary';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Clock, Tag } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import BookingForm from '@/components/BookingForm';
import { Tour } from '@/lib/types';
import { renderMarkdown, getTranslatedValue } from '@/lib/utils';
import { Locale, i18n } from '@/i18n-config';

type TourDetailPageProps = {
  params: {
    slug: string;
    lang: Locale;
  };
};

export async function generateStaticParams() {
  const tours = await getTours();
  const params = tours.flatMap(tour => {
    if (!tour || !tour.slug) return [];
    if (typeof tour.slug === 'string') {
        // If slug is a simple string, generate for all locales
        return i18n.locales.map(lang => ({ slug: tour.slug as string, lang }));
    }
    if (typeof tour.slug === 'object') {
        // If slug is an object, generate for each defined language
        return Object.entries(tour.slug).map(([lang, slug]) => ({ slug, lang: lang as Locale }));
    }
    return [];
  });
  return params;
}

export async function generateMetadata({ params }: TourDetailPageProps) {
  const tour = await getTourBySlug(params.slug);

  if (!tour) {
    return {
      title: 'Tour Not Found',
    };
  }

  const title = getTranslatedValue(tour.title, params.lang);
  const metaTitle = getTranslatedValue(tour.metaTitle, params.lang) || title;
  const description = getTranslatedValue(tour.metaDescription, params.lang) || getTranslatedValue(tour.description, params.lang).substring(0, 160);

  return {
    title: `${metaTitle} | EgittoCultura`,
    description,
  };
}

export default async function TourDetailPage({ params }: TourDetailPageProps) {
  const { lang, slug } = params;
  const tour: Tour | undefined = await getTourBySlug(slug);
  const dictionary = await getDictionary(lang);

  if (!tour) {
    notFound();
  }
  
  let itineraryItems = [];
  try {
      if (tour.itinerary && typeof tour.itinerary === 'string' && tour.itinerary.trim().startsWith('[')) {
          itineraryItems = JSON.parse(tour.itinerary);
      }
  } catch (error) {
      console.error("Failed to parse itinerary JSON:", error);
  }

  const title = getTranslatedValue(tour.title, lang);
  const descriptionHtml = renderMarkdown(getTranslatedValue(tour.description, lang));

  const galleryImages = tour.gallery && tour.gallery.length > 0 ? tour.gallery : [tour.imageUrl];


  return (
    <div className="bg-background">
      <div className="container mx-auto px-4 py-8">
        <Carousel className="w-full">
            <CarouselContent>
                {galleryImages.map((src, index) => (
                    <CarouselItem key={index}>
                        <div className="relative h-[60vh] min-h-[400px] w-full overflow-hidden rounded-lg shadow-lg">
                        <Image
                            src={src}
                            alt={`${title} gallery image ${index + 1}`}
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
            <h1 className="mb-4 text-4xl font-bold tracking-tight">{title}</h1>
            <div className="flex items-center gap-8 mb-8 text-muted-foreground">
                <div className="flex items-center gap-3">
                    <Clock className="h-6 w-6 text-accent"/>
                    <span className="text-lg">{tour.duration_days} {dictionary.tour_page.days} / {tour.duration_nights} {dictionary.tour_page.nights}</span>
                </div>
                 <div className="flex items-center gap-3">
                    <Tag className="h-6 w-6 text-accent"/>
                    <span className="text-lg">From ${tour.price.toLocaleString()}</span>
                </div>
            </div>
            <div className="prose prose-lg dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: descriptionHtml || '' }} />


            <h2 className="mt-12 mb-4 text-3xl font-semibold">{dictionary.tour_page.itinerary_title}</h2>
            <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
              {Array.isArray(itineraryItems) && itineraryItems.map((item, index) => {
                const dayTitle = getTranslatedValue(item.title, lang);
                const dayDescriptionHtml = renderMarkdown(getTranslatedValue(item.description, lang));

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
                <h2 className="text-2xl font-semibold mb-6">{dictionary.tour_page.booking_title}</h2>
                <BookingForm tourName={title} dictionary={dictionary.booking_form} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
