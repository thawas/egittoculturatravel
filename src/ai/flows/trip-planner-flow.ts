
'use server';
/**
 * @fileOverview A trip planning AI agent with two main functions: parsing user input and building an itinerary.
 *
 * - parseTripQueryFlow: Extracts structured data from a user's natural language request.
 * - architectTripFlow: Creates a detailed travel itinerary from structured user preferences.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'zod';
import { AIPromptSettings } from '@/lib/definitions';
import { getDocument, getTours } from '@/lib/data'; // USE SERVER-SIDE
import { ItineraryDay, Tour } from '@/lib/definitions';
import { Locale } from '@/i18n-config';

// Schemas for AI parsing and generation

const ParserOutputSchema = z.object({
  is_travel_request: z.boolean().describe("Is the user's query a request to plan a trip or a general travel question?"),
  response_message: z.string().nullable().describe("If the query is NOT a travel request, provide a polite response here. For general questions, answer them. For non-travel tasks, politely decline."),
  destination: z.string().nullable(),
  duration_days: z.number().nullable(),
  travel_month: z.string().nullable(),
  adults: z.number().nullable(),
  children: z.number().nullable(),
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
    if (settings && settings.isEnabled === false) {
        throw new Error("AI Trip Planner Agent is not configured or is disabled in the admin settings.");
    }
    return settings || { 
        isEnabled: true,
        parserModel: 'gemini-2.5-flash',
        architectModel: 'gemini-2.5-pro'
    };
}

// Agent 1: The "Parser"
export const parseTripQueryFlow = ai.defineFlow(
  {
    name: 'parseTripQueryFlow',
    inputSchema: z.string(),
    outputSchema: ParserOutputSchema,
  },
  async (query) => {
    const aiSettings = await getAiSettings();
    const currentDate = new Date().toISOString().split('T')[0];
    
    const defaultParserPrompt = `You are a sophisticated Travel Query Classifier and Data Extraction Agent for "Egitto Cultura Travel". Your task is to analyze user input and respond in one of three ways, outputting a strict JSON format.

**Rules:**

1.  **Classify the Query:** First, determine the user's intent. Is it:
    a. A request to plan a trip to Egypt? (e.g., "plan a 5 day trip...")
    b. A general question about travel in Egypt? (e.g., "what's the best time to visit?")
    c. Something completely unrelated to travel? (e.g., "what's the capital of France?")

2.  **Response Scenarios:**

    *   **Scenario A (Trip Planning Request):**
        *   Set \`is_travel_request\` to \`true\`.
        *   Set \`response_message\` to \`null\`.
        *   Extract all relevant details into the other JSON fields.
        *   **Duration Calculation (CRITICAL):** Your primary goal is to determine the total trip duration. First, find and sum all "nights" mentioned (e.g., "3 nights in Cairo and 4 nights on a cruise" means a total of 7 nights). Then, set \`duration_days\` as **total nights + 1**. If the user only mentions "days" (e.g., "a 7-day trip"), use that number directly for \`duration_days\`.
        *   **Missing Information:** Use \`null\` for any field you cannot determine. Do NOT guess or hallucinate.

    *   **Scenario B (General Travel Question):**
        *   Set \`is_travel_request\` to \`false\`.
        *   Provide a helpful, concise answer to the user's question in the \`response_message\` field.
        *   Set all other fields to \`null\` or empty arrays.

    *   **Scenario C (Non-Travel Query):**
        *   Set \`is_travel_request\` to \`false\`.
        *   Provide a polite, friendly message in the \`response_message\` field, explaining that you are a travel assistant for Egypt and cannot help with unrelated topics.
        *   Set all other fields to \`null\` or empty arrays.

**Current Date for Reference:** {{current_date}}

**Output Schema (JSON Only):**
{
  "is_travel_request": boolean,
  "response_message": "string or null",
  "destination": "string or null",
  "duration_days": "number or null",
  "travel_month": "string or null",
  "adults": "number or null",
  "children": "number or null",
  "budget_level": "Budget" | "Standard" | "Luxury" | null,
  "interests": "array of strings",
  "pace": "Relaxed" | "Moderate" | "Packed" | null
}`;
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
      throw new Error("Agent failed to parse the user query into a valid format.");
    }
    return output;
  }
);


// Agent 2: The "Architect"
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
    
    // Use english as a fallback for the AI to have a consistent list of tours
    const tourList = tours
      .map(tour => `- Title: "${tour.title?.[lang] || tour.title?.['en']}", Description: "${(tour.description?.[lang] || tour.description?.['en'])?.substring(0, 150)}..."`)
      .join('\n');
      
    const finalJsonFromUserForm = JSON.stringify({
      user_preferences: formData,
      available_tours_for_reference: tourList
    }, null, 2);
    
    const defaultArchitectPrompt = `You are an expert Travel Architect for "Egitto Cultura Travel". Your primary goal is to create a realistic and exciting travel itinerary based on user preferences.

**CRITICAL INSTRUCTION: Your entire response MUST be in the user's preferred language: {{lang}}. This includes all titles, descriptions, themes, etc.**

**Core Task:**
1.  **Analyze User Preferences:** Carefully review the user's request details provided below.
2.  **Adhere to Duration:** This is the most important rule. The number of days in your generated \`itinerary\` array MUST EXACTLY match the \`duration_days\` specified in the user's preferences.
3.  **Build a Logical Itinerary:** Create a day-by-day plan that is geographically and logistically feasible. Group activities by location for each day.
4.  **Incorporate Interests:** Use the \`interests\` to guide the types of activities you suggest. If cities are mentioned as interests, ensure the itinerary includes them.
5.  **Use Available Tours:** You can suggest activities from the "available_tours_for_reference" list, but you are not limited to them. Feel free to create custom activities to build a complete and coherent trip.
6.  **Provide Structured Output:** Your final output MUST be a single JSON object that strictly follows the specified schema.

**Final Verification (MANDATORY):**
Before you output the JSON, you MUST verify the following:
- Does the number of days in your \`itinerary\` array EXACTLY match the user's requested \`duration_days\`?
- Is the entire output in the correct language: **{{lang}}**?
**If not, you must fix it before responding.**

User's Verified Preferences (Your Input):
{{JSON_FROM_USER_FORM.user_preferences}}

List of Available Tours for Reference:
{{JSON_FROM_USER_FORM.available_tours_for_reference}}

**Output Format (JSON Only - Adhere Strictly to this Schema):**
{
  "trip_title": "string (A catchy, descriptive title for the entire trip plan. Example: 'A 10-Day Historical Journey Through Ancient Egypt')",
  "summary": "string (A brief, engaging 2-3 sentence summary of the trip plan.)",
  "estimated_total_cost": "string (An estimated total cost for the trip, formatted as a string, e.g., '$5,000 - $7,000 USD'. Base this on the number of days, travelers, and included tours.)",
  "itinerary": [
    {
      "day": 1,
      "date": "YYYY-MM-DD (Calculate the date for each day based on the user's start date)",
      "theme": "string (A concise theme for the day's activities. Example: 'Arrival in Cairo & Old City Exploration')",
      "activities": [
        {
          "time_of_day": "Morning | Afternoon | Evening",
          "activity_name": "string (Name of the activity or sight. If it's a tour from the list, use its title.)",
          "description": "string (A detailed paragraph describing the activity. Use markdown for formatting.)",
          "location_coordinates": "string (GPS coordinates as 'latitude,longitude', e.g., '30.0444, 31.2357')", 
          "duration": "string (Estimated duration, e.g., '2-3 hours')",
          "tip": "string (A practical tip for the activity, e.g., 'Buy tickets online to avoid queues.')"
        }
      ]
    }
  ]
}`;
    let finalPrompt = (aiSettings.architectPrompt || defaultArchitectPrompt).replace('{{JSON_FROM_USER_FORM}}', finalJsonFromUserForm);
    finalPrompt = finalPrompt.replace(/{{lang}}/g, lang);


    const llmResponse = await ai.generate({
      model: googleAI.model(aiSettings.architectModel || 'gemini-2.5-pro'),
      prompt: finalPrompt,
      output: {
        schema: ArchitectOutputSchema,
      },
    });

    const output = llmResponse.output;
    if (!output) {
      throw new Error("Agent failed to generate a valid itinerary.");
    }
    return output;
  }
);

    

