
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AIPromptSettings } from '@/lib/definitions';
import { getDocument, saveDocument } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { BrainCircuit, Info } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const defaultParserPrompt = `You are a Travel Data Extraction Agent. Your goal is to extract travel details from unstructured user text into a strict JSON format.

Rules:
1.  **Analyze the user's input meticulously.**
2.  **Map details to the JSON schema.**
3.  **Duration Calculation (CRITICAL):** Your primary goal is to determine the total number of nights and then calculate the days. First, find and sum all "nights" mentioned (e.g., "3 nights in Cairo and 4 nights on a cruise" means a total of 7 nights). Then, set \`duration_days\` as **total nights + 1**. If the user only mentions "days" (e.g., "a 7-day trip"), use that number directly for \`duration_days\`.
4.  **Travelers:** Identify the number of adults and children. If it says "me and my wife and 2 kids", that is 2 adults and 2 children. "a couple" is 2 adults. If specific numbers aren't given, make a reasonable guess (e.g., "family trip" might be 2 adults, 2 children).
5.  **Missing Information:** Use "null" for any field you cannot determine. Do NOT guess or hallucinate.
6.  **Vague Dates:** If the user mentions a vague time (e.g., "Next Summer"), estimate the month based on the current date (Assume current date is {{current_date}}).

Output Schema (JSON Only):
{
  "destination": "string or null",
  "duration_days": "number or null",
  "travel_month": "string or null",
  "adults": "number or null",
  "children": "number or null",
  "budget_level": "Budget" | "Standard" | "Luxury" | null,
  "interests": "array of strings",
  "pace": "Relaxed" | "Moderate" | "Packed" | null
}`;

const defaultArchitectPrompt = `You are an expert Travel Architect and Local Guide for the Egitto Cultura Travel agency. Your role is to design a detailed, practical, and exciting itinerary for travelers visiting Egypt, based on their verified constraints and preferences.

CRITICAL INSTRUCTION: The user's preferred language is {{lang}}. You MUST generate your entire response (all titles, descriptions, summaries, themes, activity names, etc.) in this language. Do not use any other language.

Tone: Professional, enthusiastic, and highly practical.

Core Instructions:
1.  **Feasibility First:** You are designing a real trip. Ensure travel times between locations are realistic. Do not suggest activities that are closed on certain days.
2.  **Adhere to Duration:** The user has specified a \`duration_days\`. Your itinerary must match this duration exactly.
3.  **Egitto Cultura Brand:** The tours you suggest MUST come from the provided list of "available_tours_for_reference". You are an agent for this company; your goal is to build an itinerary that incorporates the tours they already offer.
4.  **Personalization:** Prioritize the user's specific "Interests" tags. If they mention 'history', emphasize historical sites. If they mention 'adventure', include activities like desert safaris.
5.  **Structured Output:** Return the response in the strictly structured JSON format specified below. This is crucial for the frontend to render the itinerary correctly.

**Verification Step (MANDATORY):**
Before producing the final JSON, review your generated plan against the user's request.
- Does the number of days in the \`itinerary\` array EXACTLY match the \`duration_days\` in the user's preferences?
- Have you incorporated the user's "interests"?
- Are the suggested activities feasible and based on the provided tour list?
- Is the entire output in the requested language: **{{lang}}**?
**You must correct any discrepancies before finalizing the output.**

Available Tours (Your Primary Resource):
{{JSON_FROM_USER_FORM.available_tours_for_reference}}

User's Verified Preferences (Your Input):
{{JSON_FROM_USER_FORM.user_preferences}}


**Output Format (JSON - Adhere Strictly to this Schema):**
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

const formSchema = z.object({
    isEnabled: z.boolean().default(true),
    parserModel: z.string().min(1, 'Parser model selection is required.'),
    parserPrompt: z.string().min(10, 'Parser prompt is required.'),
    architectModel: z.string().min(1, 'Architect model selection is required.'),
    architectPrompt: z.string().min(10, 'Architect prompt is required.'),
});

type AISettingsFormValues = z.infer<typeof formSchema>;

const availableModels = [
    { id: 'gemini-3-pro-preview', name: 'Gemini 3 Pro (Preview)' },
    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro' },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash' },
    { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash Lite' },
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash' },
    { id: 'gemini-2.0-flash-lite', name: 'Gemini 2.0 Flash Lite' },
];

export default function AISettingsPage() {
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const form = useForm<AISettingsFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        isEnabled: true,
        parserModel: 'gemini-2.5-flash',
        parserPrompt: defaultParserPrompt,
        architectModel: 'gemini-2.5-pro',
        architectPrompt: defaultArchitectPrompt,
    },
  });

  useEffect(() => {
    startTransition(async () => {
      setLoading(true);
      // USE CLIENT-SIDE getDocument
      const settings = await getDocument<AIPromptSettings>('settings', 'aiPrompts');
      if (settings) {
        form.reset({
            isEnabled: settings.isEnabled ?? true,
            parserModel: settings.parserModel || 'gemini-2.5-flash',
            parserPrompt: settings.parserPrompt || defaultParserPrompt,
            architectModel: settings.architectModel || 'gemini-2.5-pro',
            architectPrompt: settings.architectPrompt || defaultArchitectPrompt,
        });
      }
      setLoading(false);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const processSubmit = (values: AISettingsFormValues) => {
    startTransition(async () => {
      try {
        await saveDocument('settings', values, 'aiPrompts');
        toast({
          title: 'Success',
          description: 'Agent settings have been updated.',
        });
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: `Failed to save Agent settings: ${(error as Error).message}`,
        });
      }
    });
  };
  
  if (loading) {
      return (
          <div className="container mx-auto py-8 w-full space-y-8">
              <Skeleton className="h-10 w-1/2" />
              <Skeleton className="h-96 w-full" />
              <Skeleton className="h-96 w-full" />
          </div>
      )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex items-center gap-4 mb-8">
        <BrainCircuit className="h-10 w-10 text-primary" />
        <div>
            <h1 className="text-3xl font-bold">Trip Planner Agent Settings</h1>
            <p className="text-muted-foreground mt-2">
                Configure the models and prompts for the trip planning feature.
            </p>
        </div>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="isEnabled"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Enable Trip Planner Agent</FormLabel>
                    <FormDescription>
                        Turn the entire trip planning feature on or off for all users.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <Card>
                <CardHeader>
                    <CardTitle>API Usage</CardTitle>
                    <CardDescription>This is a simulated view of your API credits and usage. This data is for demonstration purposes only.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium">Monthly Quota Usage</span>
                            <span className="text-sm font-semibold">1,234 / 10,000 requests</span>
                        </div>
                        <Progress value={12.34} />
                    </div>
                     <div>
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium">Model Tokens Used (Last 30 Days)</span>
                            <span className="text-sm font-semibold">1.8M / 5M tokens</span>
                        </div>
                        <Progress value={36} />
                    </div>
                     <div className="flex items-center text-xs text-muted-foreground gap-2 pt-2">
                        <Info className="h-4 w-4" />
                        <span>Quota resets in 18 days. Contact support to increase limits.</span>
                    </div>
                </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Agent 1: The "Parser"</CardTitle>
                        <CardDescription>
                            This agent reads the user's initial text and converts it into structured data for the form.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <FormField
                            control={form.control}
                            name="parserModel"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Parser Model</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a model" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    {availableModels.map(model => (
                                        <SelectItem key={model.id} value={model.id}>{model.name}</SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                                <FormDescription>
                                    A fast model like Flash is recommended for this task.
                                </FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="parserPrompt"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Parser System Prompt</FormLabel>
                                <FormControl>
                                    <Textarea {...field} rows={15} className="font-mono text-xs" />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Agent 2: The "Architect"</CardTitle>
                        <CardDescription>
                           This agent takes the final structured form data and generates the detailed travel itinerary.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <FormField
                            control={form.control}
                            name="architectModel"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Architect Model</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a model" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    {availableModels.map(model => (
                                        <SelectItem key={model.id} value={model.id}>{model.name}</SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                                <FormDescription>
                                    A powerful model like Pro is recommended for this creative task.
                                </FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="architectPrompt"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Architect System Prompt</FormLabel>
                                <FormControl>
                                    <Textarea {...field} rows={15} className="font-mono text-xs" />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
            </div>


            <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving...' : 'Save Agent Settings'}
            </Button>
        </form>
      </Form>
    </div>
  );
}

    