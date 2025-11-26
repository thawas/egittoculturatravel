
'use client';
import { useSearchParams, useParams, useRouter } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { generateItinerary } from '@/lib/actions';
import { getTours } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { Locale } from '@/i18n-config';
import { Tour } from '@/lib/definitions';
import { Bot, User, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import OrderForm from '../tours/[slug]/_components/OrderForm';
import { getDictionary } from '@/lib/get-dictionary';
import { toast } from '@/hooks/use-toast';

function ItineraryResult() {
    const params = useParams();
    const router = useRouter();
    const lang = params.lang as Locale;
    const searchParams = useSearchParams();
    const query = searchParams.get('q');
    const [itinerary, setItinerary] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showBookingForm, setShowBookingForm] = useState(false);
    const [dictionary, setDictionary] = useState<any>(null);

    useEffect(() => {
        if (!lang) return;
        
        const fetchDeps = async () => {
            if (!query) {
                setError('No prompt was provided. Please go back and describe your ideal trip.');
                setLoading(false);
                return;
            }
            const dict = await getDictionary(lang);
            setDictionary(dict);

            setLoading(true);
            setError('');
            try {
                // Directly fetch tours on the server via the action
                const tours: Tour[] = await getTours();
                
                const result = await generateItinerary(query, tours, lang);
                setItinerary(result);
            } catch (err) {
                console.error(err);
                setError('Sorry, the AI itinerary planner is temporarily unavailable. Please check back later.');
            } finally {
                setLoading(false);
            }
        };

        fetchDeps();
    }, [query, lang]);

    if (!dictionary) {
        return <Skeleton className="w-full h-screen" />;
    }

    const fullMessage = `Original Request: "${query}"\n\nAI-Generated Plan:\n${itinerary}`;


    return (
        <div className="container mx-auto max-w-3xl py-12 px-4">
            <div className="space-y-8">
                <div className="flex items-start gap-4">
                    <div className="bg-muted p-2 rounded-full"><User className="h-6 w-6"/></div>
                    <div>
                        <h2 className="font-semibold text-lg">Your Request</h2>
                        <p className="text-muted-foreground">{query}</p>
                    </div>
                </div>

                <div className="flex items-start gap-4">
                    <div className="bg-primary text-primary-foreground p-2 rounded-full"><Bot className="h-6 w-6"/></div>
                    <div>
                        <h2 className="font-semibold text-lg">Your Custom Itinerary</h2>
                         {loading && (
                            <div className="space-y-4 pt-2">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-4/6" />
                            </div>
                        )}
                        {error && <p className="text-destructive">{error}</p>}
                        {itinerary && (
                             <div className="prose dark:prose-invert max-w-full pt-2">
                                <ReactMarkdown>{itinerary}</ReactMarkdown>
                            </div>
                        )}
                    </div>
                </div>

                 <div className="text-center pt-8 border-t">
                    <Collapsible open={showBookingForm} onOpenChange={setShowBookingForm}>
                        <CollapsibleTrigger asChild>
                            <Button size="lg">
                                Book This Trip
                                <ChevronDown className={`h-5 w-5 ml-2 transition-transform ${showBookingForm ? 'rotate-180' : ''}`} />
                            </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                             <Card className="mt-8 text-left">
                                <CardHeader>
                                    <CardTitle>Request This Custom Trip</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <OrderForm
                                        tourId="custom-ai-trip"
                                        tourName="Custom AI Trip Plan"
                                        isQuoteRequest={true}
                                        onFormSubmit={() => {
                                            toast({ title: "Request Sent!", description: "We'll get back to you shortly with a quote for your custom trip." });
                                            router.push(`/${lang}`);
                                        }}
                                        dictionary={dictionary}
                                        prefilledMessage={fullMessage}
                                    />
                                </CardContent>
                            </Card>
                        </CollapsibleContent>
                    </Collapsible>
                </div>

                 <div className="text-center pt-4">
                    <Button variant="outline" asChild>
                        <Link href={`/${lang}`}>&larr; Back to Home</Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}


export default function TripPlannerPage() {
    return (
        <Suspense fallback={<Skeleton className="w-full h-screen" />}>
            <ItineraryResult />
        </Suspense>
    );
}
