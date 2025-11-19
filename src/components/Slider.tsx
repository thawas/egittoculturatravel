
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
        {sliders.map((slider) => {
            const ctaText = slider.callToAction?.[lang] || slider.callToAction?.['en'] || dictionary?.slider.default_cta;
            return (
                <CarouselItem key={slider.id}>
                    <div className="h-[60vh] relative">
                    <Image
                        src={slider.imageUrl}
                        alt={slider.title?.[lang] || slider.title?.['en'] || 'Slider image'}
                        fill
                        className="object-cover"
                        priority
                    />
                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center text-white p-4">
                        <h2 className="text-4xl md:text-6xl font-bold leading-tight">
                        {slider.title?.[lang] || slider.title?.['en']}
                        </h2>
                        <p className="text-lg md:text-2xl mt-4 max-w-3xl">
                        {slider.subtitle?.[lang] || slider.subtitle?.['en']}
                        </p>
                        {slider.link && ctaText && (
                            <Button asChild size="lg" className="mt-8">
                                <Link href={slider.link}>{ctaText}</Link>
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
