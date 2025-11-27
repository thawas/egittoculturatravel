
import { NextRequest, NextResponse } from 'next/server';
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'zod';
import { ItineraryDay, Tour } from '@/lib/definitions';
import { Locale } from '@/i18n-config';

// Initialize Genkit on the server
const ai = genkit({
  plugins: [googleAI()],
  // These are not needed for serverless environments
  // flowStateStore: 'local',
  // traceStore: 'local',
  // enableTracingAndMetrics: false,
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

// This is the main function that will be called by our API route
async function generateItinerary(
  query: string,
  lang: Locale,
  tours: Tour[]
) {
  const tourList = tours
    .map(tour => `- Slug: "${tour.slug}", Title: "${tour.title[lang] || tour.title['en']}", Description: "${(tour.description[lang] || tour.description['en'])?.substring(0, 150)}..."`)
    .join('\n');

  const prompt = `
    You are a tour planner for a travel agency in Egypt. Your task is to create a custom travel itinerary based on a user's request.
    The user's request is: "${query}"
    The response should be in ${lang}.

    Here is a list of available tours you can suggest. Use their slugs to reference them:
    ${tourList}

    Based on the user's query, create a coherent, day-by-day itinerary.
    For each day, provide a title and a detailed description of activities.
    If any of the available tours are a good match for a day's activities, include their slugs in the 'tourSlugs' array for that day. Do NOT invent slugs; only use the ones from the provided list.
  `;

  const llmResponse = await ai.generate({
    model: 'gemini-1.5-flash',
    prompt: prompt,
    output: {
      schema: ItinerarySuggestionSchema,
    },
  });

  const output = llmResponse.output;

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
    title: output.title,
    description: output.description,
    days: transformedDays,
  };
}


export async function POST(request: NextRequest) {
  try {
    const { query, lang, tours } = await request.json();

    if (!query || !lang || !tours) {
      return NextResponse.json({ error: 'Missing required parameters: query, lang, tours' }, { status: 400 });
    }

    const itinerary = await generateItinerary(query, lang, tours);
    
    return NextResponse.json({ itinerary });

  } catch (error) {
    console.error('[API /generate-itinerary] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
