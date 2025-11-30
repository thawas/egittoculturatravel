'use server';
/**
 * @fileOverview An AI flow for generating a tour itinerary.
 *
 * - generateItinerary: Creates a day-by-day itinerary based on a tour title and duration.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { googleAI } from '@genkit-ai/google-genai';
import { Locale, i18n } from '@/i18n-config';

const ItineraryGenerationInputSchema = z.object({
  tourTitle: z.string().describe('The title of the tour.'),
  tourDuration: z.number().describe('The total number of days for the tour.'),
  lang: z.nativeEnum(i18n.locales).describe('The language for the output.'),
});

const ItineraryDaySchema = z.object({
    day: z.number().describe("The day number of the itinerary (e.g., 1, 2, 3)."),
    title: z.string().describe("A concise title for the day's activities. Example: 'Pyramids, Sphinx, and Egyptian Museum'."),
    description: z.string().describe("A detailed paragraph describing the activities, sights, and experiences for the day. Use markdown for formatting."),
});

const ItineraryGenerationOutputSchema = z.array(ItineraryDaySchema);


export const generateItineraryFlow = ai.defineFlow(
  {
    name: 'generateItineraryFlow',
    inputSchema: ItineraryGenerationInputSchema,
    outputSchema: ItineraryGenerationOutputSchema,
  },
  async (input) => {
    const { tourTitle, tourDuration, lang } = input;
    
    const { output } = await ai.generate({
      model: googleAI.model('gemini-2.5-pro'),
      prompt: `You are an expert travel consultant for "Egitto Cultura Travel". Your task is to generate a compelling and logical day-by-day itinerary for a tour.

      **Tour Title:** "${tourTitle}"
      **Total Duration:** ${tourDuration} days
      **Output Language:** ${lang}
      
      **Instructions:**
      1.  Create a detailed itinerary for each of the ${tourDuration} days.
      2.  The tone should be professional, exciting, and have a human feeling.
      3.  The structure for each day must include a 'day' number, a 'title' for the day's theme, and a 'description' of the activities.
      4.  Ensure the activities are logical and geographically feasible for a tourist in Egypt.
      5.  All output text (titles and descriptions) MUST be in the specified output language: **${lang}**.

      Provide ONLY the array of day objects in your response.`,
      output: { schema: ItineraryGenerationOutputSchema },
    });

    return output || [];
  }
);

// Wrapper function
export async function generateItinerary(
  input: z.infer<typeof ItineraryGenerationInputSchema>
): Promise<z.infer<typeof ItineraryGenerationOutputSchema>> {
  return await generateItineraryFlow(input);
}
