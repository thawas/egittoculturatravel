
'use client';

import { Tour } from '@/lib/types';
import Price from '@/components/Price';
import { renderMarkdown } from '@/lib/utils';
import { Clock, Tag } from 'lucide-react';

interface TourDetailsProps {
    tour: Tour & { title: string, description: string };
    dictionary: any;
}

export default function TourDetails({ tour, dictionary }: TourDetailsProps) {
    const t = dictionary.tour_page;
    const descriptionHtml = renderMarkdown(tour.description);

    return (
        <div>
            <h1 className="mb-4 text-4xl font-bold tracking-tight">{tour.title}</h1>
            <div className="flex items-center gap-8 mb-8 text-muted-foreground">
                <div className="flex items-center gap-3">
                    <Clock className="h-6 w-6 text-accent"/>
                    <span className="text-lg">{tour.duration_days} {t.days} / {tour.duration_nights} {t.nights}</span>
                </div>
                <div className="flex items-center gap-3">
                    <Tag className="h-6 w-6 text-accent"/>
                    <span className="text-lg">{t.from} <Price amount={tour.price} /></span>
                </div>
            </div>
            <div className="prose prose-lg dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: descriptionHtml || '' }} />
        </div>
    );
}
