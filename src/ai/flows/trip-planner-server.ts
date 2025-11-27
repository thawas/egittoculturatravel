
'use server';

import { genkit, configureGenkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { ItineraryDay, Tour, ItineraryResult } from '@/lib/definitions';
import { Locale } from '@/i18n-config';
import { z } from 'zod';


configureGenkit({
  plugins: [googleAI()],
  logLevel: 'debug',
  enableTracingAndMetrics: true,
});

const ItinerarySuggestionSchema = z.object({
  title: z.string().describe('A catchy, descriptive title for the entire trip plan. Example: "A 3-Day Historical Journey Through Cairo"'),
  description: z.string().describe('A brief, engaging summary of the trip plan.'),
  days: z.array(z.object({
    day: z.number().describe('The day number of the itinerary (e.g., 1, 2, 3).'),
    title: z.string().describe('A concise title for the day\'s activities. Example: "Pyramids, Sphinx, and Egyptian Museum".'),
    description: z.string().describe('A detailed paragraph describing the activities, sights, and experiences for the day. Use markdown for formatting.'),
    tourSlugs: z.array(z.string()).describe('An array of slugs from the provided tour list that are relevant to this day\'s activities. Only include slugs that exist in the provided list.')
  })).describe('An array of daily itinerary plans.')
});

export async function generateItinerary(
  query: string,
  lang: Locale,
  tours: Tour[]
): Promise<ItineraryResult> {

  const tourList = tours
    .map(tour => `- Slug: "${tour.slug}", Title: "${tour.title[lang] || tour.title['en']}", Description: "${(tour.description[lang] || tour.description['en'])?.substring(0, 150)}..."`)
    .join('\n');

  try {
    const llmResponse = await genkit.generate({
      model: 'gemini-1.5-flash',
      prompt: `
        You are a tour planner for a travel agency in Egypt. Your task is to create a custom travel itinerary based on a user's request.
        The user's request is: "${query}"
        The response should be in ${lang}.

        Here is a list of available tours you can suggest. Use their slugs to reference them:
        ${tourList}

        Based on the user's query, create a coherent, day-by-day itinerary.
        For each day, provide a title and a detailed description of activities.
        If any of the available tours are a good match for a day's activities, include their slugs in the 'tourSlugs' array for that day. Do NOT invent slugs; only use the ones from the provided list.
      `,
      output: {
        schema: ItinerarySuggestionSchema,
      }
    });

    const output = llmResponse.output();
    
    if (!output) {
      throw new Error("AI failed to generate a valid itinerary.");
    }
    
    const transformedDays: ItineraryDay[] = output.days.map(day => {
      const tourSuggestions = day.tourSlugs
        .map(slug => {
          const tour = tours.find(t => t.slug === slug);
          if (!tour) return null;
          return {
            title: tour.title[lang] || tour.title['en'] || '',
            slug: tour.slug
          };
        })
        .filter((t): t is { title: string; slug: string } => t !== null);
        
      return {
        day: day.day,
        title: day.title,
        description: day.description,
        tourSuggestions
      };
    });

    return {
      itinerary: {
        title: output.title,
        description: output.description,
        days: transformedDays,
      },
      error: null,
    };
    
  } catch (e) {
    console.error('Error generating itinerary with Genkit on server:', e);
    return {
      itinerary: null,
      error: 'Sorry, the AI itinerary planner is temporarily unavailable. Please check back later.',
    };
  }
}

