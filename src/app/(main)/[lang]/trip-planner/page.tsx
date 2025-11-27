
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
        <h1 className="text-3xl font-bold mb-4">Your Custom Itinerary</h1>
        <div className="space-y-4">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (result?.error) {
    return (
      <div className="container mx-auto py-12 px-4 max-w-4xl text-center">
        <h1 className="text-3xl font-bold mb-4">Your Custom Itinerary</h1>
        <p className="text-destructive">{result.error}</p>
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
            <h1 className="text-4xl font-bold mb-4">{title}</h1>
            <p className="text-lg text-muted-foreground">{description}</p>
            <hr className="my-8" />
            {days.map((day, index) => (
                <div key={index} className="mb-8">
                    <h2 className="text-2xl font-semibold border-b-2 border-primary pb-2 mb-4">
                        Day {day.day}: {day.title}
                    </h2>
                    <ReactMarkdown>{day.description}</ReactMarkdown>
                    {day.tourSuggestions && day.tourSuggestions.length > 0 && (
                        <div className="mt-4 p-4 bg-muted rounded-lg">
                            <h4 className="font-semibold mb-2">Suggested Tours:</h4>
                            <ul className="list-disc pl-5 space-y-2">
                                {day.tourSuggestions.map(tour => (
                                    <li key={tour.slug}>
                                        <Link href={`/${lang}/tours/${tour.slug}`} className="text-primary hover:underline font-medium">
                                            {tour.title}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            ))}
        </div>
    </div>
  );
}


export default function TripPlannerPage() {
    return (
        <Suspense fallback={<div className="container mx-auto py-12 px-4 max-w-4xl"><h1 className="text-3xl font-bold mb-4">Loading...</h1></div>}>
            <TripPlannerContent />
        </Suspense>
    );
}
