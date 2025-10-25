"use server";
/**
 * @fileOverview Generates a travel itinerary using AI.
 * 
 * - generateItinerary - A function that creates a travel plan based on user input.
 */

import { ai } from "@/ai/genkit";
import { ItineraryInputSchema, ItinerarySchema, type ItineraryInput, type Itinerary } from "@/ai/schemas/itinerary-schemas";

export async function generateItinerary(input: ItineraryInput): Promise<Itinerary> {
    return itineraryGeneratorFlow(input);
}

const itineraryPrompt = ai.definePrompt({
    name: "itineraryPrompt",
    input: { schema: ItineraryInputSchema },
    output: { schema: ItinerarySchema },
    prompt: `You are an expert travel agent. Your task is to create a personalized travel itinerary for a user.

User's Destination: {{{destination}}}
Trip Duration: {{{duration}}} days
User's Interests: {{{interests}}}

Generate a detailed day-by-day itinerary based on this information. Be creative and practical. Provide a compelling title and summary for the trip. For each day, provide a title and a detailed plan. Make the daily details descriptive and engaging.`
});

const itineraryGeneratorFlow = ai.defineFlow(
    {
        name: "itineraryGeneratorFlow",
        inputSchema: ItineraryInputSchema,
        outputSchema: ItinerarySchema,
    },
    async (input) => {
        const { output } = await itineraryPrompt(input);
        return output!;
    }
);
