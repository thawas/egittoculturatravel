
'use server';

import { genkit, ai } from 'genkit';
import { z } from 'zod';
import { Tour } from './definitions';
import { Locale } from '@/i18n-config';

// Define the input schema for the flow
const ItineraryPromptInput = z.object({
  userPrompt: z.string(),
  toursJson: z.string(),
  language: z.string(),
});

// Define the output schema for the flow
const ItineraryPromptOutput = z.string();


const itineraryPrompt = ai.definePrompt(
    {
      name: 'itineraryPrompt',
      input: { schema: ItineraryPromptInput },
      output: { schema: ItineraryPromptOutput },
      prompt: `You are a helpful travel agent for a company specializing in tours of Egypt.
      Your goal is to create a compelling, personalized travel itinerary based on a user's request, using ONLY the tours provided in the JSON data.
  
      User Request: "{{userPrompt}}"
      Available Tours (JSON):
      \`\`\`json
      {{{toursJson}}}
      \`\`\`
  
      Language for response: {{language}}
  
      Instructions:
      1.  Analyze the user's request (duration, interests like history, culture, relaxation, adventure, etc.).
      2.  Select the MOST RELEVANT tours from the provided JSON that match the user's request.
      3.  Combine the selected tours into a coherent, day-by-day itinerary.
      4.  For each day, specify the tour name and briefly describe the activities based on the tour's description.
      5.  Create a short, engaging title for the overall trip.
      6.  Write a brief, exciting introduction to the trip, summarizing the adventure.
      7.  Format the entire response in Markdown. Start with the trip title as an H1, followed by the introduction, and then the day-by-day itinerary.
      8.  If no tours match the user's request, politely inform them and suggest they browse the full list of tours.
      9.  DO NOT invent tours or activities not present in the provided JSON data.
      10. Respond entirely in the specified language.
      `,
    },
);

const itineraryFlow = ai.defineFlow(
  {
    name: 'itineraryFlow',
    inputSchema: ItineraryPromptInput,
    outputSchema: ItineraryPromptOutput,
  },
  async (prompt) => {
    const llmResponse = await itineraryPrompt(prompt);
    return llmResponse.output!;
  }
);


export async function generateItinerary(
    userPrompt: string,
    tours: Tour[],
    language: Locale
): Promise<string> {
    const toursJson = JSON.stringify(
        tours.map(tour => ({
            id: tour.id,
            title: tour.title[language] || tour.title['en'],
            description: tour.description[language] || tour.description['en'],
            duration_days: tour.duration_days,
            price: tour.price,
            categoryIds: tour.categoryIds
        }))
    );
    const result = await itineraryFlow({ userPrompt, toursJson, language });
    return result;
}
