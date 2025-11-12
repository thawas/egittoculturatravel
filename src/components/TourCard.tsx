
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Tag } from 'lucide-react';
import type { Tour } from '@/lib/types';
import Price from './Price';
import { Locale } from '@/i18n-config';
import { getTranslatedValue } from '@/lib/utils';

interface TourCardProps {
  tour: Tour;
  dictionary: any;
  lang: Locale;
}

export default function TourCard({ tour, dictionary, lang }: TourCardProps) {
  const t = dictionary.tour_card;
  const tourTitle = getTranslatedValue(tour.title, lang);
  const tourDescription = getTranslatedValue(tour.description, lang);
  const tourSlug = typeof tour.slug === 'string' ? tour.slug : tour.slug[lang] || tour.slug['en'];
  const tourUrl = `/${lang}/tours/${tourSlug}`;

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col group">
      <Link href={tourUrl} className="block">
        <div className="relative h-56 w-full">
          <Image
            src={tour.imageUrl}
            alt={`Image of ${tourTitle}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            loading="lazy"
            data-ai-hint="egypt tour"
          />
        </div>
      </Link>
      <CardContent className="p-6 flex-grow flex flex-col">
        <h3 className="text-xl font-semibold mb-2 flex-grow">
          <Link href={tourUrl} className="hover:text-accent transition-colors">
            {tourTitle}
          </Link>
        </h3>
        <div className="flex items-center text-muted-foreground text-sm mb-4 space-x-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>{tour.duration_days} {dictionary.tour_page.days} / {tour.duration_nights} {dictionary.tour_page.nights}</span>
          </div>
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4" />
            <Price amount={tour.price} />
          </div>
        </div>
        <p className="text-muted-foreground text-sm line-clamp-3 mb-4 flex-grow">
          {tourDescription}
        </p>
        <Button asChild className="mt-auto w-full bg-primary text-primary-foreground hover:bg-primary/90 group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
          <Link href={tourUrl}>{t.view_details}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
