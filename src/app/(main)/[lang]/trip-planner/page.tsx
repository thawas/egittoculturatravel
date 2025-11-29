
'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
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
import { Sparkles, Bot } from 'lucide-react';
import { useDictionary } from '@/context/DictionaryContext';


function TripPlannerSkeleton() {
  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl">
        <Skeleton className="h-10 w-2/3 mx-auto mb-4" />
        <Skeleton className="h-6 w-full mx-auto mb-12" />
        <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
        </div>
    </div>
  );
}

function TripPlannerContent() {
  const searchParams = useSearchParams();
  const params = useParams();
  const lang = params.lang as Locale;
  const { dictionary } = useDictionary();

  const [query, setQuery] = useState('');
  const [result, setResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('Analyzing your request...');


  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);

    if (q) {
      const fetchItinerary = async () => {
        setLoading(true);
        try {
          // Step 1: Parse the user's natural language query
          setLoadingMessage(dictionary?.ai_planner?.parsing_message || "Analyzing your trip request...");
          const parseResponse = await fetch('/api/trip-planner', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'parse', query: q, lang: lang }),
          });

          if (!parseResponse.ok) {
            const errorBody = await parseResponse.json();
            throw new Error(errorBody.error || 'Failed to parse your request.');
          }
          const { parsedData } = await parseResponse.json();

          // Step 2: Architect the itinerary
           setLoadingMessage(dictionary?.ai_planner?.architect_message || "Building your custom itinerary...");
          const architectResponse = await fetch('/api/trip-planner', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'architect', formData: parsedData, lang: lang }),
          });

          if (!architectResponse.ok) {
            const errorBody = await architectResponse.json();
            throw new Error(errorBody.error || 'Failed to generate the itinerary.');
          }

          const { itinerary } = await architectResponse.json();
          
          setResult({ itinerary, error: null });

        } catch (e) {
          console.error('Error generating itinerary:', e);
          setResult({
            itinerary: null,
            error: (e as Error).message || dictionary?.ai_planner?.error_message || 'Sorry, the AI itinerary planner is temporarily unavailable. Please check back later.',
          });
        } finally {
          setLoading(false);
        }
      };
      fetchItinerary();
    } else {
      setLoading(false);
    }
  }, [searchParams, dictionary, lang]);

  if (loading) {
    return (
        <div className="container mx-auto py-24 px-4 max-w-2xl text-center">
            <Bot className="h-16 w-16 mx-auto mb-6 text-primary animate-pulse" />
            <h1 className="text-3xl font-bold mb-4">Crafting Your Adventure...</h1>
            <p className="text-lg text-muted-foreground">{loadingMessage}</p>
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
  
  const { trip_title, summary, itinerary } = result.itinerary;

  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl">
        <div className="prose dark:prose-invert max-w-full">
            <div className="text-center mb-12">
                 <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                    {trip_title}
                </h1>
                <p className="text-xl text-muted-foreground">{summary}</p>
            </div>

            <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
              {itinerary.map((day: any, index: number) => (
                <AccordionItem value={`item-${index}`} key={day.day}>
                  <AccordionTrigger className="text-2xl font-bold hover:no-underline">
                     <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            {day.day}
                        </span>
                        <span>{day.theme}</span>
                     </div>
                  </AccordionTrigger>
                  <AccordionContent className="pl-16 pt-4 space-y-6">
                    {day.activities.map((activity: any, actIndex: number) => (
                        <div key={actIndex}>
                            <h4 className="font-semibold text-lg">{activity.time_of_day}: {activity.activity_name}</h4>
                            <ReactMarkdown className="text-base leading-relaxed text-muted-foreground mt-1">{activity.description}</ReactMarkdown>
                            {activity.tip && (
                                <div className="mt-3 p-3 bg-blue-50 border-l-4 border-blue-400 text-blue-800 rounded-r-lg text-sm">
                                    <span className="font-semibold">Tip:</span> {activity.tip}
                                </div>
                            )}
                        </div>
                    ))}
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
        <Suspense fallback={<TripPlannerSkeleton />}>
            <TripPlannerContent />
        </Suspense>
    );
}
