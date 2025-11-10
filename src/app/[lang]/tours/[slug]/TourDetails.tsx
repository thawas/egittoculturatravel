
'use client';

import { Tour } from '@/lib/types';
import Price from '@/components/Price';
import { renderMarkdown } from '@/lib/utils';
import { Clock, Tag } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

interface ItineraryItem {
    day: number;
    title: string;
    description: string;
}

interface TourDetailsProps {
    tour: Tour & { title: string, description: string };
    itinerary: ItineraryItem[];
    dictionary: any;
}

export default function TourDetails({ tour, itinerary, dictionary }: TourDetailsProps) {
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

            <h2 className="mt-12 mb-4 text-3xl font-semibold">{t.itinerary_title}</h2>
            <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
              {Array.isArray(itinerary) && itinerary.map((item: any, index) => {
                const dayDescriptionHtml = renderMarkdown(item.description);
                
                return (
                    <AccordionItem value={`item-${index}`} key={index}>
                      <AccordionTrigger className="text-xl font-semibold">{t.day} {item.day}: {item.title}</AccordionTrigger>
                      <AccordionContent>
                         <div className="prose prose-lg dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: dayDescriptionHtml || ''}} />
                      </AccordionContent>
                    </AccordionItem>
                )
              })}
            </Accordion>
        </div>
    );
}
