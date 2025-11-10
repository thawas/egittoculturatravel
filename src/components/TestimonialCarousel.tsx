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

interface Testimonial {
  id: string;
  authorName: string;
  quote: string;
  isVisible: boolean;
}

interface TestimonialCarouselProps {
  testimonials: Testimonial[];
}

export default function TestimonialCarousel({ testimonials }: TestimonialCarouselProps) {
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
          const authorName = testimonial.authorName;
          const quote = testimonial.quote;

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
