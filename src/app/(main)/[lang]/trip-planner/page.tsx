'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { getToursClient } from '@/lib/client-data';
import { ItineraryResult, Tour } from '@/lib/definitions';
import { Locale } from '@/i18n-config';
import { Skeleton } from '@/components/ui/skeleton';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Sparkles } from 'lucide-react';

async function generateItineraryOnClient(
  query: string,
  lang: Locale,
  tours: Tour[]
): Promise<ItineraryResult> {
  try {
    const response = await fetch('/api/generate-itinerary', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, lang, tours }), // Pass tours in the body
    });

    if (!response.ok) {
      const errorBody = await response.json();
      throw new Error(errorBody.error || 'Failed to generate itinerary');
    }

    const result = await response.json();
    return { itinerary: result.itinerary, error: null };

  } catch (e) {
    console.error('Error calling itinerary API:', e);
    return {
      itinerary: null,
      error: 'Sorry, the AI itinerary planner is temporarily unavailable. Please check back later.',
    };
  }
}


function TripPlannerContent() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState('');
  const [lang, setLang] = useState<Locale>('en');
  const [result, setResult] = useState<ItineraryResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    const l = (searchParams.get('lang') as Locale) || 'en';
    setQuery(q);
    setLang(l);

    if (q) {
      const fetchItinerary = async () => {
        setLoading(true);
        try {
          // 1. Fetch tours on the client
          const tours = await getToursClient();
          // 2. Call the API route with the tours data
          const itineraryResult = await generateItineraryOnClient(q, l, tours);
          setResult(itineraryResult);
        } catch (e) {
          console.error('Error generating itinerary:', e);
          setResult({
            itinerary: null,
            error: 'Sorry, the AI itinerary planner is temporarily unavailable. Please check back later.',
          });
        } finally {
          setLoading(false);
        }
      };
      fetchItinerary();
    } else {
      setLoading(false);
    }
  }, [searchParams]);

  if (loading) {
    return (
      <div className="container mx-auto py-12 px-4 max-w-4xl">
        <Skeleton className="h-12 w-3/4 mb-4" />
        <Skeleton className="h-6 w-full mb-8" />
        <div className="space-y-4">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      </div>
    );
  }

  if (result?.error) {
    return (
      <div className="container mx-auto py-12 px-4 max-w-4xl text-center">
        <h1 className="text-3xl font-bold mb-4">Trip Planner</h1>
        <p className="text-destructive bg-destructive/10 p-4 rounded-md">{result.error}</p>
         <Button asChild className="mt-8">
          <Link href={`/${lang}`}>Return Home</Link>
        </Button>
      </div>
    );
  }

  if (!result?.itinerary) {
    return (
      <div className="container mx-auto py-12 px-4 max-w-4xl text-center">
        <h1 className="text-3xl font-bold mb-4">Plan Your Trip</h1>
        <p>It looks like you haven't provided a trip description.</p>
         <Button asChild className="mt-4">
          <Link href={`/${lang}`}>Return Home</Link>
        </Button>
      </div>
    );
  }
  
  const { title, description, days } = result.itinerary;

  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl">
        <div className="prose dark:prose-invert max-w-full">
            <div className="text-center mb-12">
                 <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                    {title}
                </h1>
                <p className="text-xl text-muted-foreground">{description}</p>
            </div>

            <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
              {days.map((day, index) => (
                <AccordionItem value={`item-${index}`} key={day.day}>
                  <AccordionTrigger className="text-2xl font-bold hover:no-underline">
                     <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            {day.day}
                        </span>
                        <span>{day.title}</span>
                     </div>
                  </AccordionTrigger>
                  <AccordionContent className="pl-16 pt-4">
                    <ReactMarkdown className="text-base leading-relaxed">{day.description}</ReactMarkdown>
                     {day.tourSuggestions && day.tourSuggestions.length > 0 && (
                        <div className="mt-6 p-4 bg-muted/50 rounded-lg border">
                            <h4 className="font-semibold mb-3 flex items-center gap-2 text-primary"><Sparkles className="h-5 w-5" /> Suggested Tours for this Day:</h4>
                            <ul className="list-disc pl-5 space-y-2">
                                {day.tourSuggestions.map(tour => (
                                    <li key={tour.slug}>
                                        <Link href={`/${lang}/tours/${tour.slug}`} className="text-foreground hover:underline font-medium">
                                            {tour.title}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
        </div>
    </div>
  );
}


export default function TripPlannerPage() {
    return (
        <Suspense fallback={
            <div className="container mx-auto py-12 px-4 max-w-4xl">
                 <Skeleton className="h-12 w-3/4 mb-4" />
                 <Skeleton className="h-6 w-full mb-8" />
            </div>
        }>
            <TripPlannerContent />
        </Suspense>
    );
}
