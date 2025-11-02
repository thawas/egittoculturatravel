

import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Tour, TranslatableString } from '@/lib/types';
import { Clock, Tag } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Locale } from '@/i18n-config';
import Price from './Price';

interface TourCardProps {
  tour: Tour;
  lang: Locale;
  dictionary: {
    from: string;
    view_details: string;
  };
}

function getTranslatedValue(field: string | TranslatableString, lang: Locale) {
    if (typeof field === 'object' && field !== null && lang in field) {
        return (field as any)[lang] || (field as any).en || '';
    }
    return field as string;
}

export default function TourCard({ tour, lang, dictionary }: TourCardProps) {
  const tourUrl = `/${lang}/tours/${tour.slug}`;
  const title = getTranslatedValue(tour.title, lang);
  const description = getTranslatedValue(tour.description, lang);
  const price = typeof tour.price === 'number' ? tour.price : tour.price.adult;
  
  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col group">
      <Carousel className="w-full tour-card-carousel">
        <CarouselContent>
          {tour.gallery && tour.gallery.length > 0 ? (
            tour.gallery.map((src, index) => (
              <CarouselItem key={index}>
                <Link href={tourUrl} className="block">
                  <div className="relative h-56 w-full">
                    <Image
                      src={src}
                      alt={`Image of ${title} ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      loading="lazy"
                      data-ai-hint="egypt tour"
                    />
                  </div>
                </Link>
              </CarouselItem>
            ))
          ) : (
             <CarouselItem>
                <Link href={tourUrl} className="block">
                  <div className="relative h-56 w-full">
                    <Image
                      src={tour.imageUrl}
                      alt={`Image of ${title}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      loading="lazy"
                      data-ai-hint="egypt tour"
                    />
                  </div>
                </Link>
              </CarouselItem>
          )}
        </CarouselContent>
        {tour.gallery && tour.gallery.length > 1 && (
          <>
            <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-background/50 hover:bg-background/80" />
            <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-background/50 hover:bg-background/80" />
          </>
        )}
      </Carousel>
      <CardContent className="p-6 flex-grow flex flex-col">
        <h3 className="text-xl font-semibold mb-2 flex-grow">
          <Link href={tourUrl} className="hover:text-accent transition-colors">
            {title}
          </Link>
        </h3>
        <div className="flex items-center text-muted-foreground text-sm mb-4 space-x-4">
            <div className="flex items-center gap-2">
                <Clock className="h-4 w-4"/>
                <span>{tour.duration}</span>
            </div>
             <div className="flex items-center gap-2">
                <Tag className="h-4 w-4"/>
                <span>{dictionary.from} <Price amount={price} /></span>
            </div>
        </div>
        <p className="text-muted-foreground text-sm mb-4 line-clamp-3 flex-grow">
          {description}
        </p>
        <Button asChild className="mt-auto w-full bg-primary text-primary-foreground hover:bg-primary/90 group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
          <Link href={tourUrl}>{dictionary.view_details}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

    

