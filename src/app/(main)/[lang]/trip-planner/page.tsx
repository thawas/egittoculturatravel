
'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useParams, useRouter } from 'next/navigation';
import { ArchitectOutput, ParserOutput, Tour } from '@/lib/definitions';
import { Locale } from '@/i18n-config';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Bot, Sparkles, Download, Share2 } from 'lucide-react';
import { useDictionary } from '@/context/DictionaryContext';
import ItineraryBuilderForm from './_components/ItineraryBuilderForm';
import ItineraryBookingForm from './_components/ItineraryBookingForm';
import ReactMarkdown from 'react-markdown';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { getToursClient } from '@/lib/client-data';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';

type PlannerStage = 'parsing' | 'building' | 'info_reply' | 'generating' | 'displaying' | 'error';

function TripPlannerContent() {
  const searchParams = useSearchParams();
  const params = useParams();
  const router = useRouter();
  const lang = params.lang as Locale;
  const { dictionary } = useDictionary();

  const [stage, setStage] = useState<PlannerStage>('parsing');
  const [initialQuery, setInitialQuery] = useState<string>('');
  const [parsedData, setParsedData] = useState<ParserOutput | null>(null);
  const [confirmedRequest, setConfirmedRequest] = useState<ParserOutput | null>(null);
  const [finalItinerary, setFinalItinerary] = useState<ArchitectOutput | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState('');
  const [tours, setTours] = useState<Tour[]>([]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setInitialQuery(q);
      handleParseRequest(q);
    } else {
        setErrorMessage("No trip description provided. Please start from the homepage.");
        setStage('error');
    }
     setShareUrl(window.location.href);

     // Fetch tours on component mount
     getToursClient(true).then(setTours).catch(err => {
        console.error("Failed to fetch tours:", err);
        setErrorMessage("Could not load necessary tour data. Please try again.");
        setStage('error');
     });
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
      if (!response.ok) {
         const errorBody = await response.json();
         throw new Error(errorBody.error || 'Failed to parse your request.');
      }
      const { parsedData: data } = await response.json();
      
      if (data.is_travel_request) {
        setParsedData(data);
        setStage('building');
      } else {
        // Handle non-travel-requests (general questions, declines)
        setParsedData(data); // We still store the data to display the response_message
        setStage('info_reply');
      }

    } catch (e) {
      console.error('Parsing failed:', e);
      setErrorMessage((e as Error).message || 'Failed to understand your request.');
      setStage('error');
    }
  };

  const handleArchitectRequest = async (formData: any) => {
    if (tours.length === 0) {
        setErrorMessage("Tour data is not available yet. Please wait a moment and try again.");
        setStage('error');
        return;
    }

    setStage('generating');
    setConfirmedRequest(formData);
    try {
      const response = await fetch('/api/trip-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'architect', formData: { ...formData, lang }, tours }),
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
  
   const getFullItineraryAsText = () => {
    if (!finalItinerary || !confirmedRequest) return '';

    let text = `**My Custom Trip to Egypt**\n\n`;
    text += `*Original Request:* "${initialQuery}"\n\n`;
    text += `**Confirmed Details:**\n`;
    text += `- Destination: ${confirmedRequest.destination || 'Not specified'}\n`;
    text += `- Duration: ${confirmedRequest.duration_days} days\n`;
    text += `- Travelers: ${confirmedRequest.adults || 0} Adults, ${confirmedRequest.children || 0} Children\n`;
    text += `- Interests: ${confirmedRequest.interests.join(', ')}\n\n`;
    text += `--- \n\n`;

    text += `**${finalItinerary.trip_title}**\n`;
    text += `${finalItinerary.summary}\n\n`;

    finalItinerary.itinerary.forEach(day => {
        text += `**Day ${day.day}: ${day.theme}**\n`;
        day.activities.forEach(activity => {
            text += `*${activity.time_of_day}:* ${activity.activity_name}\n`;
        });
        text += '\n';
    });
    
    text += `--- \n\nDesign your next trip with Egitto Cultura Travel Planner:\n${window.location.origin}/${lang}`;
    
    return text;
  }

  const downloadItinerary = () => {
    const textContent = getFullItineraryAsText().replace(/\*/g, ''); // Simple markdown removal
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${finalItinerary?.trip_title.replace(/\s/g, '_') || 'Egypt_Itinerary'}.txt`;
    document.body.appendChild(a);
    a.click();
    // Use a timeout to ensure the download has initiated before revoking the URL
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
  }
  
  const shareOnWhatsApp = () => {
      const text = getFullItineraryAsText();
      const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank');
  }


  if (stage === 'parsing' || stage === 'generating') {
    return (
        <div className="container mx-auto py-24 px-4 max-w-2xl text-center">
            <Bot className="h-16 w-16 mx-auto mb-6 text-primary animate-pulse" />
            <h1 className="text-3xl font-bold mb-4">
                {stage === 'parsing' ? 'Analyzing Your Request...' : 'Crafting Your Adventure...'}
            </h1>
            <p className="text-lg text-muted-foreground">
                {stage === 'parsing' 
                    ? 'Our planning agent is understanding your travel preferences.' 
                    : 'Your personal itinerary is being generated. This may take a moment.'
                }
            </p>
        </div>
    );
  }

  if (stage === 'building' && parsedData) {
    return <ItineraryBuilderForm initialData={parsedData} onSubmit={handleArchitectRequest} dictionary={dictionary} initialQuery={initialQuery} />
  }

  if (stage === 'info_reply' && parsedData?.response_message) {
    return (
      <div className="container mx-auto py-12 px-4 max-w-2xl text-center">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Response from our Travel Agent</AlertTitle>
          <AlertDescription className="mt-2 text-left">
             <p className="italic text-muted-foreground mb-4">You asked: "{initialQuery}"</p>
             <p>{parsedData.response_message}</p>
          </AlertDescription>
        </Alert>
         <Button asChild className="mt-8" onClick={() => router.push(`/${lang}`)}>
          <Link href={`/${lang}`}>Return Home</Link>
        </Button>
      </div>
    );
  }

  if (stage === 'displaying' && finalItinerary && confirmedRequest) {
     const { trip_title, summary, itinerary } = finalItinerary;
     const itineraryForBooking = `I'm interested in the following AI-generated itinerary:\n\nTrip: ${trip_title}\nSummary: ${summary}\n\nConfirmed Details:\n- Destination: ${confirmedRequest.destination || 'N/A'}\n- Duration: ${confirmedRequest.duration_days} days\n- Travelers: ${confirmedRequest.adults} Adults, ${confirmedRequest.children} Children\n- Interests: ${confirmedRequest.interests.join(', ')}`;


    return (
        <div className="container mx-auto py-12 px-4 max-w-4xl">
            <div className="prose dark:prose-invert max-w-full">
                <div className="text-center mb-12">
                     <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                        {trip_title}
                    </h1>
                    <p className="text-xl text-muted-foreground">{summary}</p>
                     <div className="flex justify-center gap-2 mt-6">
                        <Button onClick={downloadItinerary} variant="outline"><Download className="mr-2 h-4 w-4" /> Download</Button>
                        <Button onClick={shareOnWhatsApp} variant="outline"><Share2 className="mr-2 h-4 w-4" /> Share</Button>
                    </div>
                </div>
                
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle>Your Trip Request</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                        <div>
                            <p className="font-semibold text-muted-foreground">Original Request</p>
                            <p className="italic">"{initialQuery}"</p>
                        </div>
                        <Separator/>
                         <div>
                            <p className="font-semibold text-muted-foreground">Confirmed Details</p>
                            <ul className="list-disc pl-5">
                                <li>Destination: {confirmedRequest.destination || 'Not specified'}</li>
                                <li>Duration: {confirmedRequest.duration_days} days</li>
                                <li>Travelers: {confirmedRequest.adults || 0} Adults, ${confirmedRequest.children || 0} Children</li>
                                <li>Interests: ${confirmedRequest.interests.join(', ')}</li>
                                {confirmedRequest.budget_level && <li>Budget: {confirmedRequest.budget_level}</li>}
                                {confirmedRequest.pace && <li>Pace: {confirmedRequest.pace}</li>}
                            </ul>
                        </div>
                    </CardContent>
                </Card>


                <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                  {itinerary.sort((a,b) => a.day - b.day).map((day: any, index: number) => (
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
                    prefilledMessage={itineraryForBooking}
                    dictionary={dictionary}
                    confirmedRequest={confirmedRequest}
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
