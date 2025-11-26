
'use client';
import { useSearchParams, useParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { generateItinerary } from '@/lib/actions';
import { getTours } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { Locale } from '@/i18n-config';
import { Tour } from '@/lib/definitions';
import { Bot, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

function ItineraryResult() {
    const params = useParams();
    const lang = params.lang as Locale;
    const searchParams = useSearchParams();
    const query = searchParams.get('q');
    const [itinerary, setItinerary] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!lang) return;
        if (!query) {
            setError('No prompt was provided. Please go back and describe your ideal trip.');
            setLoading(false);
            return;
        }

        const fetchItinerary = async () => {
            setLoading(true);
            setError('');
            try {
                // We need to fetch the tours on the server to pass to the AI
                const toursResponse = await fetch(`/api/tours?lang=${lang}`);
                if (!toursResponse.ok) {
                    throw new Error('Failed to fetch tours for context.');
                }
                const tours: Tour[] = await toursResponse.json();
                
                const result = await generateItinerary(query, tours, lang);
                setItinerary(result);
            } catch (err) {
                console.error(err);
                setError('Sorry, the AI itinerary planner is temporarily unavailable. Please check back later.');
            } finally {
                setLoading(false);
            }
        };

        fetchItinerary();
    }, [query, lang]);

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
                 <div className="text-center pt-8">
                    <Button asChild>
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
