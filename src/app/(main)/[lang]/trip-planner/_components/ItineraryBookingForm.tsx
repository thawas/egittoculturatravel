
'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import OrderForm from "../../tours/[slug]/_components/OrderForm";
import { toast } from "@/hooks/use-toast";
import { ParserOutput } from "@/lib/definitions";

interface ItineraryBookingFormProps {
    tourName: string;
    prefilledMessage: string;
    dictionary: any;
    confirmedRequest: ParserOutput;
}

export default function ItineraryBookingForm({ tourName, prefilledMessage, dictionary, confirmedRequest }: ItineraryBookingFormProps) {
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
                    onFormSubmit={() => toast({ title: "Quote Request Sent!", description: "Our team will review your custom itinerary and get back to you shortly."})}
                    dictionary={dictionary}
                    prefilledMessage={prefilledMessage}
                    prefilledAdults={confirmedRequest.adults}
                    prefilledChildren={confirmedRequest.children}
                />
            </CardContent>
        </Card>
    )
}

    