
'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel';
import { Slider as SliderDef } from '@/lib/definitions';
import { Locale } from '@/i18n-config';
import { Skeleton } from './ui/skeleton';
import { Button } from './ui/button';
import Autoplay from "embla-carousel-autoplay";
import { cn } from '@/lib/utils';

function hexToRgba(hex: string, opacity: number): string {
    if (!hex || !hex.startsWith('#')) return `rgba(0, 0, 0, ${opacity})`;
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
        r = parseInt(hex[1] + hex[1], 16);
        g = parseInt(hex[2] + hex[2], 16);
        b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
        r = parseInt(hex.substring(1, 3), 16);
        g = parseInt(hex.substring(3, 5), 16);
        b = parseInt(hex.substring(5, 7), 16);
    } else {
        return `rgba(0, 0, 0, ${opacity})`;
    }
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

const trimText = (text: string | undefined, maxLength: number) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
};


export function Slider({ dictionary, lang, sliders, loading }: { dictionary: any, lang: Locale, sliders: SliderDef[], loading: boolean }) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);
  const [count, setCount] = React.useState(0);

  const autoplayPlugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  );

  React.useEffect(() => {
    if (!api) {
      return;
    }
    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api]);


  if (loading) {
    return (
        <div className="w-full h-[60vh] relative">
            <Skeleton className="w-full h-full" />
        </div>
    )
  }

  return (
    <div className="relative">
      <Carousel 
        setApi={setApi}
        className="w-full"
        plugins={[autoplayPlugin.current]}
        onMouseEnter={autoplayPlugin.current.stop}
        onMouseLeave={autoplayPlugin.current.reset}
      >
        <CarouselContent>
          {sliders.map((slider, index) => {
              const title = slider.title?.[lang] || slider.title?.['en'] || '';
              const description = slider.description?.[lang] || slider.description?.['en'] || '';
              const buttonText = slider.buttonText?.[lang] || slider.buttonText?.['en'] || dictionary?.slider.default_cta;
              const overlayOpacity = (slider.overlayOpacity ?? 50) / 100;
              const overlayColor = hexToRgba(slider.overlayColor || '#000000', overlayOpacity);
              const imageSrc = slider.imageUrl;

              const buttonHref = slider.buttonUrl?.startsWith('/')
                ? `/${lang}${slider.buttonUrl}`
                : slider.buttonUrl;

              return (
                  <CarouselItem key={slider.id}>
                      <div className="h-[70vh] md:h-[80vh] relative">
                        {imageSrc && (
                          <Image
                              src={imageSrc}
                              alt={title}
                              fill
                              className="object-cover"
                              priority={index === 0}
                          />
                        )}
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white p-4" style={{ backgroundColor: overlayColor }}>
                            <h2 className="text-4xl md:text-6xl font-bold leading-tight">
                              {title}
                            </h2>
                            <p className="text-lg md:text-2xl mt-4 max-w-3xl">
                              {trimText(description, 150)}
                            </p>
                            
                            {slider.buttonUrl && buttonText && buttonHref && (
                                <Button asChild size="lg" className="mt-8" variant="secondary">
                                    <Link href={buttonHref}>{buttonText}</Link>
                                </Button>
                            )}
                        </div>
                      </div>
                  </CarouselItem>
              )
          })}
        </CarouselContent>
        <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10 hidden md:flex" />
        <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10 hidden md:flex" />
      </Carousel>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
            {Array.from({ length: count }).map((_, i) => (
                <button
                    key={i}
                    onClick={() => api?.scrollTo(i)}
                    className={cn(
                        "h-2 w-2 rounded-full bg-white transition-all",
                        i + 1 === current ? "w-4 bg-primary" : "bg-white/50"
                    )}
                    aria-label={`Go to slide ${i + 1}`}
                />
            ))}
      </div>
    </div>
  );
}
