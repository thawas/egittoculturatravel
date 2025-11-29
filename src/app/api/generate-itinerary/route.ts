import { NextRequest, NextResponse } from 'next/server';
import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'zod';
import { ItineraryDay, Tour, AIPromptSettings } from '@/lib/definitions';
import { Locale } from '@/i18n-config';
import { getDocument } from '@/lib/data'; // Correctly import from server-side data functions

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

async function getAiSettings(): Promise<AIPromptSettings> {
    // Use the server-side getDocument
    const settings = await getDocument<AIPromptSettings>('settings', 'aiPrompts');
    if (!settings?.architectModel || !settings?.architectPrompt || !settings.isEnabled) {
        throw new Error("AI Trip Planner is not configured or is disabled.");
    }
    return settings;
}

// This is the main function that will be called by our API route
async function generateItinerary(
  query: string,
  lang: Locale,
  tours: Tour[]
) {
  const aiSettings = await getAiSettings();
  
  const tourList = tours
    .map(tour => `- Slug: "${tour.slug?.[lang] || tour.slug?.['en']}", Title: "${tour.title?.[lang] || tour.title?.['en']}", Description: "${(tour.description?.[lang] || tour.description?.['en'])?.substring(0, 150)}..."`)
    .join('\n');
    
  const finalJsonFromUserForm = JSON.stringify({
    request: query,
    language: lang,
    available_tours: tourList
  }, null, 2);

  const prompt = aiSettings.architectPrompt?.replace('{{JSON_FROM_USER_FORM}}', finalJsonFromUserForm) || '';

  const llmResponse = await ai.generate({
    model: googleAI.model(aiSettings.architectModel!),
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
        const tour = tours.find(t => (t.slug?.[lang] || t.slug?.['en']) === slug);
        if (!tour) return null;
        return {
          title: tour.title?.[lang] || tour.title?.['en'] || '',
          slug: tour.slug?.[lang] || tour.slug?.['en'] || ''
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
