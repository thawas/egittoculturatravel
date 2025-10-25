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
