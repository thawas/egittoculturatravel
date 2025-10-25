"use server";
/**
 * @fileOverview Generates a travel itinerary using AI.
 * 
 * - generateItinerary - A function that creates a travel plan based on user input.
 * - ItineraryInput - The input type for the itinerary generation.
 * - Itinerary - The output type representing the generated travel plan.
 */

import { ai } from "@/ai/genkit";
import { z } from "zod";

export const ItineraryInputSchema = z.object({
  destination: z.string().describe("The travel destination."),
  duration: z.number().describe("The duration of the trip in days."),
  interests: z.string().describe("The user's interests and preferences for the trip."),
});
export type ItineraryInput = z.infer<typeof ItineraryInputSchema>;

export const ItinerarySchema = z.object({
    title: z.string().describe("A creative and catchy title for the trip itinerary. For example: 'A Culinary and Artistic Journey Through Rome'."),
    summary: z.string().describe("A brief, engaging one-paragraph summary of the overall trip plan."),
    itinerary: z.array(z.object({
        day: z.number().describe("The day number of the itinerary."),
        title: z.string().describe("A short, catchy title for the day's activities. For example: 'Ancient Wonders and Roman Feasts'."),
        details: z.string().describe("A detailed plan for the day, including suggested activities, sights, and dining options. Use markdown for formatting if needed.")
    })).describe("A day-by-day plan for the trip.")
});
export type Itinerary = z.infer<typeof ItinerarySchema>;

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
