import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Tour } from '@/lib/types';
import { Clock, Tag } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

interface TourCardProps {
  tour: Tour;
}

export default function TourCard({ tour }: TourCardProps) {
  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col">
      <Carousel className="w-full tour-card-carousel">
        <CarouselContent>
          {tour.gallery.length > 0 ? (
            tour.gallery.map((src, index) => (
              <CarouselItem key={index}>
                <Link href={`/tours/${tour.slug}`} className="block">
                  <div className="relative h-56 w-full">
                    <Image
                      src={src}
                      alt={`Image of ${tour.title} ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      loading="lazy"
                      data-ai-hint="tour destination"
                    />
                  </div>
                </Link>
              </CarouselItem>
            ))
          ) : (
             <CarouselItem>
                <Link href={`/tours/${tour.slug}`} className="block">
                  <div className="relative h-56 w-full">
                    <Image
                      src={tour.imageUrl}
                      alt={`Image of ${tour.title}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      loading="lazy"
                      data-ai-hint="tour destination"
                    />
                  </div>
                </Link>
              </CarouselItem>
          )}
        </CarouselContent>
        {tour.gallery.length > 1 && (
          <>
            <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-background/50 hover:bg-background/80" />
            <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-background/50 hover:bg-background/80" />
          </>
        )}
      </Carousel>
      <CardContent className="p-6 flex-grow flex flex-col">
        <h3 className="text-xl font-semibold mb-2 flex-grow">
          <Link href={`/tours/${tour.slug}`} className="hover:text-accent transition-colors">
            {tour.title}
          </Link>
        </h3>
        <div className="flex items-center text-muted-foreground text-sm mb-4 space-x-4">
            <div className="flex items-center gap-2">
                <Clock className="h-4 w-4"/>
                <span>{tour.duration}</span>
            </div>
             <div className="flex items-center gap-2">
                <Tag className="h-4 w-4"/>
                <span>From ${tour.price.toLocaleString()}</span>
            </div>
        </div>
        <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
          {tour.description}
        </p>
        <Button asChild className="mt-auto w-full bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href={`/tours/${tour.slug}`}>View Details</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
