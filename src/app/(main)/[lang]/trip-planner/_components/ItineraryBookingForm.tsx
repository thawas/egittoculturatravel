'use client';
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import OrderForm from "../../tours/[slug]/_components/OrderForm";
import { toast } from "@/hooks/use-toast";
import { ParserOutput } from "@/lib/definitions";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { useDictionary } from "@/context/DictionaryContext";

interface ItineraryBookingFormProps {
    tourName: string;
    prefilledMessage: string;
    dictionary: any;
    confirmedRequest: ParserOutput;
}

export default function ItineraryBookingForm({ tourName, prefilledMessage, dictionary, confirmedRequest }: ItineraryBookingFormProps) {
    const [isSubmitted, setIsSubmitted] = useState(false);
    const router = useRouter();
    const lang = useDictionary().dictionary?.navigation.home === 'Home' ? 'en' : 'it'; // A simple way to get lang on client

    const handleFormSubmit = () => {
        toast({ title: "Quote Request Sent!", description: "Our team will review your custom itinerary and get back to you shortly."});
        setIsSubmitted(true);
    };
    
    const handlePlanAnother = () => {
        router.push(`/${lang}`);
    }

    if (isSubmitted) {
        return (
            <Card className="bg-muted/50 text-center">
                <CardHeader>
                    <div className="mx-auto bg-green-100 p-3 rounded-full w-fit">
                        <CheckCircle className="h-10 w-10 text-green-600" />
                    </div>
                    <CardTitle className="pt-4">Thank You!</CardTitle>
                    <CardDescription>
                        Your custom itinerary has been sent to our travel experts. We will review your request and get back to you with a personalized quote shortly.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handlePlanAnother}>Plan Another Trip</Button>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="bg-muted/50">
            <CardHeader>
                <CardTitle>Ready to Book?</CardTitle>
                <CardDescription>
                    Like what you see? Fill out the form below to get a personalized quote for this custom itinerary from our travel experts.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <OrderForm
                    tourId="custom-ai-trip"
                    tourName={tourName}
                    isQuoteRequest={true}
                    onFormSubmit={handleFormSubmit}
                    dictionary={dictionary}
                    prefilledMessage={prefilledMessage}
                    prefilledAdults={confirmedRequest.adults}
                    prefilledChildren={confirmedRequest.children}
                />
            </CardContent>
        </Card>
    )
}
