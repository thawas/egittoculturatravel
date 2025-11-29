
'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useParams, useRouter } from 'next/navigation';
import { ArchitectOutput, ParserOutput } from '@/lib/definitions';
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
import { Bot } from 'lucide-react';
import { useDictionary } from '@/context/DictionaryContext';
import ItineraryBuilderForm from './_components/ItineraryBuilderForm';
import ItineraryBookingForm from './_components/ItineraryBookingForm';


type PlannerStage = 'parsing' | 'building' | 'generating' | 'displaying' | 'error';

function TripPlannerContent() {
  const searchParams = useSearchParams();
  const params = useParams();
  const router = useRouter();
  const lang = params.lang as Locale;
  const { dictionary } = useDictionary();

  const [stage, setStage] = useState<PlannerStage>('parsing');
  const [parsedData, setParsedData] = useState<ParserOutput | null>(null);
  const [finalItinerary, setFinalItinerary] = useState<ArchitectOutput | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      handleParseRequest(q);
    } else {
        setErrorMessage("No trip description provided. Please start from the homepage.");
        setStage('error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleParseRequest = async (query: string) => {
    setStage('parsing');
    try {
      const response = await fetch('/api/trip-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'parse', query }),
      });
      if (!response.ok) throw new Error(await response.text());
      const { parsedData: data } = await response.json();
      setParsedData(data);
      setStage('building');
    } catch (e) {
      console.error('Parsing failed:', e);
      setErrorMessage((e as Error).message || 'Failed to understand your request.');
      setStage('error');
    }
  };

  const handleArchitectRequest = async (formData: any) => {
    setStage('generating');
    try {
      const response = await fetch('/api/trip-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'architect', formData, lang }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate itinerary.');
      }
      const { itinerary } = await response.json();
      setFinalItinerary(itinerary);
      setStage('displaying');
    } catch (e) {
      console.error('Architect failed:', e);
      setErrorMessage((e as Error).message || 'An unexpected error occurred while building your itinerary.');
      setStage('error');
    }
  };


  if (stage === 'parsing' || stage === 'generating') {
    return (
        <div className="container mx-auto py-24 px-4 max-w-2xl text-center">
            <Bot className="h-16 w-16 mx-auto mb-6 text-primary animate-pulse" />
            <h1 className="text-3xl font-bold mb-4">
                {stage === 'parsing' ? 'Analyzing Your Request...' : 'Crafting Your Adventure...'}
            </h1>
            <p className="text-lg text-muted-foreground">
                {stage === 'parsing' 
                    ? 'Our AI is understanding your travel preferences.' 
                    : 'Your personal itinerary is being generated. This may take a moment.'
                }
            </p>
        </div>
    );
  }

  if (stage === 'building' && parsedData) {
    return <ItineraryBuilderForm initialData={parsedData} onSubmit={handleArchitectRequest} dictionary={dictionary} />
  }

  if (stage === 'displaying' && finalItinerary) {
     const { trip_title, summary, itinerary } = finalItinerary;
     const itineraryText = itinerary.map(day => 
        `Day ${day.day}: ${day.theme}\n` + 
        day.activities.map(act => `- ${act.time_of_day}: ${act.activity_name}`).join('\n')
      ).join('\n\n');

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
             <div className="mt-12">
                <ItineraryBookingForm
                    tourName={trip_title}
                    prefilledMessage={`I'm interested in the following AI-generated itinerary:\n\n${trip_title}\n${summary}\n\n${itineraryText}`}
                    dictionary={dictionary}
                />
            </div>
        </div>
    );
  }

  if (stage === 'error') {
     return (
      <div className="container mx-auto py-12 px-4 max-w-4xl text-center">
        <h1 className="text-3xl font-bold mb-4">An Error Occurred</h1>
        <p className="text-destructive bg-destructive/10 p-4 rounded-md">{errorMessage}</p>
         <Button asChild className="mt-8" onClick={() => router.push(`/${lang}`)}>
          <Link href={`/${lang}`}>Return Home</Link>
        </Button>
      </div>
    );
  }

  return null; // Fallback
}


export default function TripPlannerPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <TripPlannerContent />
        </Suspense>
    );
}
