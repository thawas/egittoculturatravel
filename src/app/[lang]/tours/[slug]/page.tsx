

import { getTourBySlug, getTours } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Clock, Tag, Check, X } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import BookingForm from '@/components/BookingForm';
import { Locale } from '@/i18n-config';
import { TranslatableString, Tour } from '@/lib/types';
import Price from '@/components/Price';
import { getDictionary } from '@/get-dictionary';


function getTranslatedValue(field: string | TranslatableString | undefined, lang: Locale, fallback?: string): string {
    if (typeof field === 'object' && field !== null) {
        return (field as any)[lang] || (field as any).en || fallback || '';
    }
    return (field as string) || fallback || '';
}

function renderMarkdown(text: string) {
    if (!text) return null;
    const bold = /\*\*(.*?)\*\*/g;
    const italic = /\*(.*?)\*/g;
    const bullets = /^\s*[\*-]\s(.*)/gm;

    let html = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    html = html.replace(bold, '<strong>$1</strong>');
    html = html.replace(italic, '<em>$1</em>');
    
    if (bullets.test(html)) {
        html = '<ul>' + html.replace(bullets, '<li>$1</li>') + '</ul>';
        html = html.replace(/<\/ul>\n?<ul>/g, '').replace(/<\/li>\n?<li>/g, '</li><li>');
    }
    
    return html.replace(/\n/g, '<br />').replace(/<br \/><li>/g, '<li>');
}


type TourDetailPageProps = {
  params: {
    slug: string;
    lang: Locale;
  };
};

export async function generateMetadata({ params }: TourDetailPageProps) {
  const tour = await getTourBySlug(params.slug);

  if (!tour) {
    return {
      title: 'Tour Not Found',
    };
  }
  
  const title = getTranslatedValue(tour.metaTitle, params.lang, getTranslatedValue(tour.title, params.lang));
  const description = getTranslatedValue(tour.metaDescription, params.lang, getTranslatedValue(tour.description, params.lang, '').substring(0, 160));
  const keywords = getTranslatedValue(tour.keywords, params.lang);

  return {
    title: `${title} | EgittoCultura`,
    description,
    keywords
  };
}

export default async function TourDetailPage({ params }: TourDetailPageProps) {
  const tour: Tour | undefined = await getTourBySlug(params.slug);
  const dictionary = await getDictionary(params.lang);
  const t = dictionary.tour_page;

  if (!tour) {
    notFound();
  }
  
  const title = getTranslatedValue(tour.title, params.lang);
  const description = getTranslatedValue(tour.description, params.lang);
  
  const descriptionHtml = renderMarkdown(description);
  
  let itineraryItems = [];
  try {
      if (tour.itinerary) {
          itineraryItems = JSON.parse(tour.itinerary);
      }
  } catch (error) {
      console.error("Failed to parse itinerary JSON:", error);
  }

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
                    <span className="text-lg">{tour.duration}</span>
                </div>
                 <div className="flex items-center gap-3">
                    <Tag className="h-6 w-6 text-accent"/>
                    <span className="text-lg">{t.from} <Price amount={tour.price} /></span>
                </div>
            </div>
            
            <div className="prose prose-lg dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: descriptionHtml || '' }} />

            <h2 className="mt-12 mb-4 text-3xl font-semibold">{t.itinerary_title}</h2>
            <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
              {Array.isArray(itineraryItems) && itineraryItems.map((item: any, index) => {
                const dayTitle = getTranslatedValue(item.title, params.lang);
                const dayDescriptionHtml = renderMarkdown(getTranslatedValue(item.description, params.lang));
                
                return (
                    <AccordionItem value={`item-${index}`} key={index}>
                      <AccordionTrigger className="text-xl font-semibold">{t.day} {item.day}: {dayTitle}</AccordionTrigger>
                      <AccordionContent>
                         <div className="prose prose-lg dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: dayDescriptionHtml || ''}} />
                      </AccordionContent>
                    </AccordionItem>
                )
              })}
            </Accordion>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <h2 className="text-2xl font-semibold mb-6">{t.booking_title}</h2>
                <BookingForm tourName={title} dictionary={dictionary.booking_form} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
