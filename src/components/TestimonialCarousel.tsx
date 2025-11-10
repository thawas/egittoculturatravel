"use client";

import { Card, CardContent } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { Testimonial, TranslatableString } from "@/lib/types"
import { Locale } from "@/i18n-config";

interface TestimonialCarouselProps {
  testimonials: Testimonial[];
  lang: Locale;
}

function getTranslatedValue(field: string | TranslatableString | undefined, lang: Locale, fallback: string = ''): string {
    if (typeof field === 'object' && field !== null) {
        return (field as any)[lang] || (field as any).en || fallback;
    }
    return (field as string) || fallback;
}


export default function TestimonialCarousel({ testimonials, lang }: TestimonialCarouselProps) {
  return (
    <Carousel
      opts={{
        align: "start",
        loop: true,
      }}
      className="w-full"
    >
      <CarouselContent>
        {testimonials.map((testimonial) => {
          const authorName = getTranslatedValue(testimonial.authorName, lang);
          const quote = getTranslatedValue(testimonial.quote, lang);

          return (
            <CarouselItem key={testimonial.id} className="md:basis-1/2 lg:basis-1/3">
              <div className="p-1">
                <Card className="h-full flex flex-col">
                  <CardContent className="flex flex-col items-center justify-center p-6 text-center flex-grow">
                    <p className="text-muted-foreground italic mb-4 flex-grow">"{quote}"</p>
                    <div className="flex items-center gap-4">
                      <Avatar>
                          <AvatarFallback>{authorName ? authorName.charAt(0).toUpperCase() : 'A'}</AvatarFallback>
                      </Avatar>
                      <div className="font-semibold">{authorName}</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          )
        })}
      </CarouselContent>
      <CarouselPrevious className="hidden sm:flex" />
      <CarouselNext className="hidden sm:flex" />
    </Carousel>
  )
}
