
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
} from '@/components/ui/carousel';
import { getSliders } from '@/lib/data';
import { Slider as SliderDef } from '@/lib/definitions';
import { Locale } from '@/i18n-config';
import { useParams } from 'next/navigation';
import { Skeleton } from './ui/skeleton';
import { Button } from './ui/button';
import { Input } from './ui/input';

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

export function Slider({ dictionary }: { dictionary: any }) {
  const params = useParams();
  const [sliders, setSliders] = React.useState<SliderDef[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [lang, setLang] = React.useState<Locale>('en');

  React.useEffect(() => {
    const currentLang = (params.lang || 'en') as Locale;
    setLang(currentLang);
    const fetchSliders = async () => {
      setLoading(true);
      const allSliders = await getSliders();
      setSliders(allSliders);
      setLoading(false);
    };
    fetchSliders();
  }, [params]);

  if (loading) {
    return (
        <div className="w-full h-[60vh] relative">
            <Skeleton className="w-full h-full" />
        </div>
    )
  }

  return (
    <Carousel className="w-full" opts={{ loop: true }}>
      <CarouselContent>
        {sliders.map((slider, index) => {
            const buttonText = slider.buttonText?.[lang] || slider.buttonText?.['en'] || dictionary?.slider.default_cta;
            const overlayOpacity = (slider.overlayOpacity ?? 50) / 100;
            const overlayColor = hexToRgba(slider.overlayColor || '#000000', overlayOpacity);

            return (
                <CarouselItem key={slider.id}>
                    <div className="h-[70vh] md:h-[80vh] relative">
                      <Image
                          src={slider.imageUrl}
                          alt={slider.title?.[lang] || slider.title?.['en'] || 'Slider image'}
                          fill
                          className="object-cover"
                          priority={index === 0}
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white p-4" style={{ backgroundColor: overlayColor }}>
                          <h2 className="text-4xl md:text-6xl font-bold leading-tight">
                            {slider.title?.[lang] || slider.title?.['en']}
                          </h2>
                          <p className="text-lg md:text-2xl mt-4 max-w-3xl">
                            {slider.description?.[lang] || slider.description?.['en']}
                          </p>
                          
                          {slider.buttonUrl && buttonText && (
                              <Button asChild size="lg" className="mt-8">
                                  <Link href={slider.buttonUrl}>{buttonText}</Link>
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
  );
}
