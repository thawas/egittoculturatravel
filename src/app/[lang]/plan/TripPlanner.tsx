
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { generateItinerary } from '@/ai/flows/itinerary-generator';
import type { Itinerary } from '@/ai/schemas/itinerary-schemas';
import { useState } from "react";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const plannerSchema = z.object({
    destination: z.string().min(2, { message: "Please enter a destination." }),
    duration: z.coerce.number().min(1, { message: "Duration must be at least 1 day." }).max(30, { message: "Duration cannot exceed 30 days." }),
    interests: z.string().min(10, { message: "Please describe your interests (at least 10 characters)." }),
});

export default function TripPlanner({ dictionary }: { dictionary: any }) {
    const [itinerary, setItinerary] = useState<Itinerary | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const form = useForm<z.infer<typeof plannerSchema>>({
        resolver: zodResolver(plannerSchema),
        defaultValues: {
            destination: "",
            duration: 7,
            interests: "",
        },
    });

    async function onSubmit(values: z.infer<typeof plannerSchema>) {
        setIsLoading(true);
        setItinerary(null);
        try {
            const result = await generateItinerary(values);
            setItinerary(result);
        } catch (error) {
            console.error("Failed to generate itinerary:", error);
            // You could show a toast notification here
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Wand2 /> {dictionary.title}</CardTitle>
                    <CardDescription>{dictionary.description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="destination"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{dictionary.destination_label}</FormLabel>
                                            <FormControl>
                                                <Input placeholder={dictionary.destination_placeholder} {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="duration"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{dictionary.duration_label}</FormLabel>
                                            <FormControl>
                                                <Input type="number" min="1" max="30" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <FormField
                                control={form.control}
                                name="interests"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{dictionary.interests_label}</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder={dictionary.interests_placeholder}
                                                className="min-h-[100px]"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" disabled={isLoading} className="w-full">
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        {dictionary.generating_button}
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="mr-2 h-4 w-4" />
                                        {dictionary.generate_button}
                                    </>
                                )}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            {itinerary && (
                 <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>{itinerary.title}</CardTitle>
                        <CardDescription>{itinerary.summary}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {itinerary.itinerary.map((day, index) => (
                            <div key={index}>
                                {index > 0 && <Separator className="my-6" />}
                                <h3 className="text-xl font-bold mb-2">Day {day.day}: {day.title}</h3>
                                <p className="text-muted-foreground whitespace-pre-wrap">{day.details}</p>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
