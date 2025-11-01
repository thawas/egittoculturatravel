
import { getTourBySlug, getTours, getSettings } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Clock, Tag, MapPin, Check, X } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import BookingForm from '@/components/BookingForm';
import { Locale, i18n } from '@/i18n-config';
import { TranslatableString } from '@/lib/types';


function getTranslatedValue(field: string | TranslatableString | undefined, lang: Locale): string {
    if (typeof field === 'object' && field !== null && lang in field) {
        return (field as any)[lang] || (field as any).en;
    }
    return field as string || '';
}

function getTranslatedItinerary(itinerary: any, lang: Locale) {
    if (typeof itinerary === 'object' && itinerary !== null && (itinerary.en || itinerary.ar || itinerary.it)) {
        return itinerary[lang] || itinerary.en || [];
    }
    return itinerary || [];
}

type TourDetailPageProps = {
  params: {
    slug: string;
    lang: Locale;
  };
};

export async function generateStaticParams() {
  const tours = await getTours();
  const params = i18n.locales.flatMap(lang => 
    tours.map(tour => ({ lang, slug: tour.slug }))
  );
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
  const description = getTranslatedValue(tour.description, params.lang).substring(0, 160);

  return {
    title: `${title} | EgittoCultura`,
    description: description,
  };
}

export default async function TourDetailPage({ params }: TourDetailPageProps) {
  const tour = await getTourBySlug(params.slug);
  const settings = await getSettings();

  if (!tour) {
    notFound();
  }
  
  const title = getTranslatedValue(tour.title, params.lang);
  const description = getTranslatedValue(tour.description, params.lang);
  const itinerary = getTranslatedItinerary(tour.itinerary, params.lang);

  return (
    <div className="bg-background">
      {/* Gallery Carousel */}
      <div className="container mx-auto px-4 py-8">
        <Carousel className="w-full">
            <CarouselContent>
                {tour.gallery && tour.gallery.length > 0 ? (
                    tour.gallery.map((src, index) => (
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
                    ))
                ) : (
                    <CarouselItem>
                        <div className="relative h-[60vh] min-h-[400px] w-full overflow-hidden rounded-lg shadow-lg">
                        <Image
                            src={tour.imageUrl}
                            alt={`${title} main image`}
                            fill
                            className="object-cover"
                            sizes="100vw"
                            priority
                            data-ai-hint="egypt tour destination"
                        />
                        </div>
                    </CarouselItem>
                )}
            </CarouselContent>
            {tour.gallery && tour.gallery.length > 1 && (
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
                    <span className="text-lg">{tour.duration}</span>
                </div>
                 <div className="flex items-center gap-3">
                    <Tag className="h-6 w-6 text-accent"/>
                    <span className="text-lg">From {settings.currencySymbol}{tour.price.toLocaleString()}</span>
                </div>
            </div>
            <p className="text-lg text-muted-foreground">
              {description}
            </p>

            <h2 className="mt-12 mb-4 text-3xl font-semibold">Daily Itinerary</h2>
            <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
              {itinerary && Array.isArray(itinerary) && itinerary.map((item: any) => (
                <AccordionItem value={`item-${item.day}`} key={item.day}>
                  <AccordionTrigger className="text-xl font-semibold">Day {item.day}: {item.title}</AccordionTrigger>
                  <AccordionContent className="text-base text-muted-foreground pt-2">
                    {item.description}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <h2 className="text-2xl font-semibold mb-6">Book This Adventure</h2>
                <div className="space-y-6">
                    <div>
                        <h3 className="text-xl font-semibold mb-3">What's Included</h3>
                        <ul className="space-y-2">
                            {tour.included.map((item, index) => (
                                <li key={index} className="flex items-start gap-3">
                                    <Check className="h-5 w-5 text-green-500 mt-1 shrink-0" />
                                    <span className="text-muted-foreground">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                     <div>
                        <h3 className="text-xl font-semibold mb-3">What's Not Included</h3>
                         <ul className="space-y-2">
                            {tour.notIncluded.map((item, index) => (
                                <li key={index} className="flex items-start gap-3">
                                    <X className="h-5 w-5 text-destructive mt-1 shrink-0" />
                                    <span className="text-muted-foreground">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <BookingForm tourName={title} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
