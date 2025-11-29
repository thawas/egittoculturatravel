
'use server';

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'zod';
import { AIPromptSettings } from '@/lib/definitions';
import { getDocument, getToursClient } from '@/lib/client-data';
import { ItineraryDay, Tour } from '@/lib/definitions';
import { Locale } from '@/i18n-config';

// Schemas for AI parsing and generation

const ParserOutputSchema = z.object({
  destination: z.string().nullable(),
  duration_days: z.number().nullable(),
  travel_month: z.string().nullable(),
  travelers_count: z.number(),
  budget_level: z.enum(["Budget", "Standard", "Luxury"]).nullable(),
  interests: z.array(z.string()),
  pace: z.enum(["Relaxed", "Moderate", "Packed"]).nullable(),
});
export type ParserOutput = z.infer<typeof ParserOutputSchema>;


const ArchitectOutputSchema = z.object({
  trip_title: z.string().describe("A catchy, descriptive title for the entire trip plan. Example: 'A 3-Day Historical Journey Through Cairo'"),
  summary: z.string().describe("A brief, engaging summary of the trip plan."),
  estimated_total_cost: z.string().describe("An estimated total cost for the trip, formatted as a string (e.g., '$5,000 - $7,000 USD')."),
  itinerary: z.array(z.object({
    day: z.number().describe("The day number of the itinerary (e.g., 1, 2, 3)."),
    date: z.string().describe("The specific date for this day's plan in YYYY-MM-DD format."),
    theme: z.string().describe("A concise theme for the day's activities. Example: 'Arrival & Downtown Exploration'."),
    activities: z.array(z.object({
        time_of_day: z.string().describe("e.g., Morning, Afternoon, Evening"),
        activity_name: z.string().describe("Name of the activity or sight."),
        description: z.string().describe("Detailed paragraph describing the activity. Use markdown for formatting."),
        location_coordinates: z.string().describe("GPS coordinates as 'latitude,longitude'."),
        duration: z.string().describe("Estimated duration, e.g., '2-3 hours'."),
        tip: z.string().optional().describe("A practical tip for the activity, e.g., 'Buy tickets online to avoid queues.'")
    }))
  }))
});
export type ArchitectOutput = z.infer<typeof ArchitectOutputSchema>;


// Helper to fetch AI settings from Firestore
async function getAiSettings(): Promise<AIPromptSettings> {
    const settings = await getDocument<AIPromptSettings>('settings', 'aiPrompts');
    // We provide defaults here now, but we still check if the feature is explicitly disabled.
    if (settings && settings.isEnabled === false) {
        throw new Error("AI Trip Planner is not configured or is disabled in the admin settings.");
    }
    // Return fetched settings or a default object.
    return settings || { isEnabled: true };
}

// Agent 1: The Parser
export const parseTripQueryFlow = ai.defineFlow(
  {
    name: 'parseTripQueryFlow',
    inputSchema: z.string(),
    outputSchema: ParserOutputSchema,
  },
  async (query) => {
    const aiSettings = await getAiSettings();
    const currentDate = new Date().toISOString().split('T')[0];
    
    // Use the fetched prompt or a default one.
    const defaultParserPrompt = `You are a Travel Data Extraction Agent...`; // Abridged for brevity
    const finalPrompt = (aiSettings.parserPrompt || defaultParserPrompt).replace('{{current_date}}', currentDate);

    const llmResponse = await ai.generate({
      model: googleAI.model(aiSettings.parserModel || 'gemini-2.5-flash'),
      prompt: `${finalPrompt}\n\nUser Input: "${query}"`,
      output: {
        schema: ParserOutputSchema,
      },
    });
    
    const output = llmResponse.output;
    if (!output) {
      throw new Error("AI failed to parse the user query into a valid format.");
    }
    return output;
  }
);


// Agent 2: The Architect
export const architectTripFlow = ai.defineFlow(
  {
    name: 'architectTripFlow',
    inputSchema: z.object({
        formData: z.any(),
        tours: z.array(z.any())
    }),
    outputSchema: ArchitectOutputSchema,
  },
  async ({ formData, tours }) => {
    const aiSettings = await getAiSettings();
    
    const lang = (formData.lang as Locale) || 'en';
    
    const tourList = tours
      .map(tour => `- Title: "${tour.title?.[lang] || tour.title?.['en']}", Description: "${(tour.description?.[lang] || tour.description?.['en'])?.substring(0, 150)}..."`)
      .join('\n');
      
    const finalJsonFromUserForm = JSON.stringify({
      user_preferences: formData,
      available_tours_for_reference: tourList
    }, null, 2);
    
    const defaultArchitectPrompt = `You are an expert Travel Architect...`; // Abridged for brevity
    const finalPrompt = (aiSettings.architectPrompt || defaultArchitectPrompt).replace('{{JSON_FROM_USER_FORM}}', finalJsonFromUserForm);

    const llmResponse = await ai.generate({
      model: googleAI.model(aiSettings.architectModel || 'gemini-2.5-pro'),
      prompt: finalPrompt,
      output: {
        schema: ArchitectOutputSchema,
      },
    });

    const output = llmResponse.output;
    if (!output) {
      throw new Error("AI failed to generate a valid itinerary.");
    }
    return output;
  }
);
