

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
import { AIPromptSettings, SiteSettings } from '@/lib/definitions';
import { getDocument, saveDocument } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { BrainCircuit, Info, Bot, Languages, FileText, BarChart, Key, Sparkles, Wand } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import SingleImageSelector from '../tours/_components/SingleImageSelector';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useFirebase } from '@/firebase';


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

const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const formSchema = (locales: string[]) => z.object({
    isEnabled: z.boolean().default(true),
    isContentCreationEnabled: z.boolean().default(true),
    isTripPlannerEnabled: z.boolean().default(true),
    aiTripTitle: createOptionalLocalizedStringSchema(locales).optional(),
    aiTripDescription: createOptionalLocalizedStringSchema(locales).optional(),
    aiTripImageUrl: z.string().url().or(z.literal('')).optional(),
    parserModel: z.string().min(1, 'Parser model selection is required.'),
    parserPrompt: z.string().min(10, 'Parser prompt is required.'),
    architectModel: z.string().min(1, 'Architect model selection is required.'),
    architectPrompt: z.string().min(10, 'Architect prompt is required.'),
    translatorModel: z.string().min(1, 'Translation model selection is required.'),
    contentGeneratorModel: z.string().min(1, 'Content generator model is required.'),
    seoGeneratorModel: z.string().min(1, 'SEO generator model is required.'),
});

type AISettingsFormValues = z.infer<ReturnType<typeof formSchema>>;

const availableModels = [
    { id: 'gemini-1.0-pro', name: 'Gemini 1.0 Pro' },
    { id: 'gemini-1.5-flash-latest', name: 'Gemini 1.5 Flash' },
    { id: 'gemini-1.5-pro-latest', name: 'Gemini 1.5 Pro' },
    { id: 'gemini-pro-latest', name: 'Gemini Pro Latest' },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash' },
    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro' },
    { id: 'gemini-flash-latest', name: 'Gemini Flash Latest' },
    { id: 'gemini-2.5-flash-preview-tts', name: 'Gemini 2.5 Flash TTS (Preview)' },
    { id: 'gemini-2.5-pro-preview-tts', name: 'Gemini 2.5 Pro TTS (Preview)' },
    { id: 'gemini-2.5-flash-image-preview', name: 'Gemini 2.5 Flash Image (Preview)' },
    { id: 'gemini-3-pro-preview', name: 'Gemini 3 Pro (Preview)' },
];

const modelRateLimits: Record<string, { rpm?: number; tpm?: number }> = {
    'gemini-1.0-pro': { rpm: 60, tpm: 1_000_000 },
    'gemini-1.5-flash-latest': { rpm: 60, tpm: 1_000_000 },
    'gemini-1.5-pro-latest': { rpm: 2, tpm: 32_768 },
    'gemini-pro-latest': { rpm: 60, tpm: 1_000_000 },
    'gemini-2.5-flash': { rpm: 60, tpm: 1_000_000 },
    'gemini-2.5-pro': { rpm: 2, tpm: 32_768 },
};

export default function AISettingsPage() {
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);
  const [languages, setLanguages] = useState<any[]>([]);
  const { user } = useFirebase();

  const locales = languages.map(l => l.code);
  const currentFormSchema = formSchema(locales);
  const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

  const form = useForm<AISettingsFormValues>({
    resolver: zodResolver(currentFormSchema),
    defaultValues: {
        isEnabled: true,
        isContentCreationEnabled: true,
        isTripPlannerEnabled: true,
        aiTripTitle: emptyLocalized,
        aiTripDescription: emptyLocalized,
        aiTripImageUrl: '',
        parserModel: 'gemini-1.5-flash-latest',
        parserPrompt: defaultParserPrompt,
        architectModel: 'gemini-1.5-pro-latest',
        architectPrompt: defaultArchitectPrompt,
        translatorModel: 'gemini-1.5-flash-latest',
        contentGeneratorModel: 'gemini-1.5-pro-latest',
        seoGeneratorModel: 'gemini-1.5-flash-latest',
    },
  });

  useEffect(() => {
    async function fetchAndSetData() {
        setLoading(true);
        try {
            const [settings, siteSettings, localizationConfig] = await Promise.all([
              getDocument<AIPromptSettings>('settings', 'aiPrompts'),
              getDocument<SiteSettings>('settings', 'site'),
              getDocument<any>('localization', 'site'),
            ]);
            
            const availableLanguages = localizationConfig?.languages || [];
            setLanguages(availableLanguages);
            const currentLocales = availableLanguages.map((l:any) => l.code);
            const emptyLoc = currentLocales.reduce((acc:any, lang:any) => ({ ...acc, [lang]: '' }), {});

            // Start with defaults from the form
            const defaultVals = { ...form.getValues() };

            const finalTripTitle = settings?.aiTripTitle || siteSettings?.aiTripTitle || emptyLoc;
            const finalTripDescription = settings?.aiTripDescription || siteSettings?.aiTripDescription || emptyLoc;
            const finalTripImageUrl = settings?.aiTripImageUrl || siteSettings?.aiTripImageUrl || '';
            
            // Merge all settings, with aiPrompts settings taking precedence
            form.reset({
                isEnabled: settings?.isEnabled ?? true,
                isContentCreationEnabled: settings?.isContentCreationEnabled ?? true,
                isTripPlannerEnabled: settings?.isTripPlannerEnabled ?? true,
                aiTripTitle: finalTripTitle,
                aiTripDescription: finalTripDescription,
                aiTripImageUrl: finalTripImageUrl,
                parserModel: settings?.parserModel || defaultVals.parserModel,
                parserPrompt: settings?.parserPrompt || defaultVals.parserPrompt,
                architectModel: settings?.architectModel || defaultVals.architectModel,
                architectPrompt: settings?.architectPrompt || defaultVals.architectPrompt,
                translatorModel: settings?.translatorModel || defaultVals.translatorModel,
                contentGeneratorModel: settings?.contentGeneratorModel || defaultVals.contentGeneratorModel,
                seoGeneratorModel: settings?.seoGeneratorModel || defaultVals.seoGeneratorModel,
            });

        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Failed to load AI settings.',
            });
        } finally {
            setLoading(false);
        }
    }
    fetchAndSetData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const callAI = async (action: string, payload: any) => {
    if (!user) {
        toast({ variant: 'destructive', title: "Authentication Error", description: "You must be logged in to perform this action." });
        return null;
    }
    try {
        const response = await fetch('/api/ai-content', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'X-User-ID': user.uid,
                'X-User-Email': user.email || '',
             },
            body: JSON.stringify({ action, ...payload }),
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`AI service failed with status ${response.status}: ${errorText}`);
        }
        
        try {
            return await response.json();
        } catch(e) {
            throw new Error(`AI service returned an invalid response. Please try again.`);
        }
    } catch (e) {
        toast({ variant: 'destructive', title: "AI Error", description: (e as Error).message });
        return null;
    }
  };

  const handleTranslate = async (fieldName: 'aiTripTitle' | 'aiTripDescription', sourceLang: string) => {
      startTransition(async () => {
          const text = form.getValues(`${fieldName}.${sourceLang}`);
          if (!text) {
              toast({ variant: 'destructive', title: "No text to translate", description: `Please enter text in the source field first.`});
              return;
          }
          const targetLanguages = locales.filter(l => l !== sourceLang);
          const result = await callAI('translate', { text, sourceLanguage: sourceLang, targetLanguages });
          if (result && result.translations) {
              for (const [lang, translatedText] of Object.entries(result.translations)) {
                  form.setValue(`${fieldName}.${lang}`, translatedText as string);
              }
              toast({ title: 'Success', description: 'Field translated successfully.' });
          }
      });
  };

  const handleGenerate = async (fieldName: 'aiTripTitle' | 'aiTripDescription', lang: string) => {
      startTransition(async () => {
        let title: string = '';
        if (fieldName === 'aiTripDescription') {
            title = form.getValues(`aiTripTitle.${lang}`) || '';
            if (!title) {
                toast({ variant: 'destructive', title: 'Title is Missing', description: `Please provide a title for ${lang.toUpperCase()} before generating a description.`});
                return;
            }
        } else {
             title = 'A catchy title for an AI-powered trip planner for Egypt';
        }

        const result = await callAI('generate-description', { title, contentType: 'Homepage Section' });
        if (result && result.description) {
            form.setValue(`${fieldName}.${lang}`, result.description);
            toast({ title: 'Success', description: `Content for ${lang.toUpperCase()} generated.` });
        }
      });
  };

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
    <TooltipProvider>
    <div className="container mx-auto py-8 w-full">
      <div className="flex items-center gap-4 mb-8">
        <BrainCircuit className="h-10 w-10 text-primary" />
        <div>
            <h1 className="text-3xl font-bold">AI Agent Settings</h1>
            <p className="text-muted-foreground mt-2">
                Configure the models and prompts for all AI-powered features.
            </p>
        </div>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Master Switches</CardTitle>
                    <CardDescription>Enable or disable major AI functionalities across the site.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="isEnabled"
                      render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                              <FormLabel className="text-base">Enable All AI Features</FormLabel>
                              <FormDescription>
                                  This is the master switch. If this is off, no AI features will be available.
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
                    <FormField
                      control={form.control}
                      name="isContentCreationEnabled"
                      render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                              <FormLabel className="text-base">Enable Content Creation Tools</FormLabel>
                              <FormDescription>
                                  Enables the AI translation and generation buttons inside admin forms.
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
                     <FormField
                      control={form.control}
                      name="isTripPlannerEnabled"
                      render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                              <FormLabel className="text-base">Enable AI Trip Planner</FormLabel>
                              <FormDescription>
                                  Enables the AI trip planner section on the homepage for public users.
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
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Key className="h-5 w-5" /> API Configuration</CardTitle>
                </CardHeader>
                <CardContent>
                    <Alert>
                        <Info className="h-4 w-4" />
                        <AlertTitle>API Key Location</AlertTitle>
                        <AlertDescription>
                            For security and technical reasons, the Gemini API key must be stored as an environment variable named `GEMINI_API_KEY` in the `.env` file at the root of your project. It cannot be set from this admin panel.
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><BarChart className="h-5 w-5" /> Free Tier Rate Limits</CardTitle>
                    <CardDescription>
                        This table shows the standard free-tier rate limits for the available Gemini models. Usage is subject to Google's policies.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead>Model Name</TableHead>
                            <TableHead className="text-right">Requests per Minute (RPM)</TableHead>
                            <TableHead className="text-right">Tokens per Minute (TPM)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {Object.entries(modelRateLimits).map(([modelId, limits]) => {
                                const model = availableModels.find(m => m.id === modelId);
                                return (
                                <TableRow key={modelId}>
                                    <TableCell className="font-medium">{model?.name || modelId}</TableCell>
                                    <TableCell className="text-right">{limits.rpm?.toLocaleString() || 'N/A'}</TableCell>
                                    <TableCell className="text-right">{limits.tpm?.toLocaleString() || 'N/A'}</TableCell>
                                </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Content Creation Agents</CardTitle>
                    <CardDescription>Configure the models used for translation and content generation in the admin forms.</CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-3 gap-6">
                    <FormField
                        control={form.control}
                        name="translatorModel"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel className="flex items-center gap-2"><Languages className="h-4 w-4" /> Translation Model</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                <SelectContent>
                                    {availableModels.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormDescription>Used for translating content between languages.</FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="contentGeneratorModel"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel className="flex items-center gap-2"><FileText className="h-4 w-4" /> Content Generation Model</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                <SelectContent>
                                    {availableModels.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormDescription>Used for generating descriptions and other body content.</FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="seoGeneratorModel"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>SEO Generation Model</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                <SelectContent>
                                    {availableModels.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormDescription>Used for generating meta titles, descriptions, and keywords.</FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle>AI Trip Planner</CardTitle>
                    <CardDescription>Configure the homepage trip planner section and the AI agents that power it.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Card>
                         <CardHeader>
                            <CardTitle>Homepage Section</CardTitle>
                            <CardDescription>Customize the appearance of the trip planner section on the homepage.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Tabs defaultValue={languages[0]?.code || 'en'} className="w-full">
                                <TabsList>
                                    {languages.map((lang:any) => (
                                        <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
                                    ))}
                                </TabsList>
                                {languages.map((lang:any) => (
                                    <TabsContent key={lang.code} value={lang.code} className="space-y-4 pt-4">
                                        <FormField
                                            control={form.control}
                                            name={`aiTripTitle.${lang.code}`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <div className="flex items-center justify-between">
                                                        <FormLabel>Planner Title ({lang.name})</FormLabel>
                                                        <div className="flex items-center gap-1">
                                                            <Tooltip>
                                                                <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleGenerate('aiTripTitle', lang.code)} disabled={isPending}><Sparkles className="h-4 w-4" /></Button></TooltipTrigger>
                                                                <TooltipContent><p>Generate a title</p></TooltipContent>
                                                            </Tooltip>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate('aiTripTitle', lang.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                                                                <TooltipContent><p>Translate this title</p></TooltipContent>
                                                            </Tooltip>
                                                        </div>
                                                    </div>
                                                    <FormControl><Input placeholder={`Title in ${lang.name}`} {...field} value={field.value || ''} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name={`aiTripDescription.${lang.code}`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <div className="flex items-center justify-between">
                                                        <FormLabel>Planner Description ({lang.name})</FormLabel>
                                                        <div className="flex items-center gap-1">
                                                            <Tooltip>
                                                                <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleGenerate('aiTripDescription', lang.code)} disabled={isPending}><Sparkles className="h-4 w-4" /></Button></TooltipTrigger>
                                                                <TooltipContent><p>Generate a description from title</p></TooltipContent>
                                                            </Tooltip>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate('aiTripDescription', lang.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                                                                <TooltipContent><p>Translate this description</p></TooltipContent>
                                                            </Tooltip>
                                                        </div>
                                                    </div>
                                                    <FormControl><Textarea placeholder={`Description in ${lang.name}`} {...field} value={field.value || ''} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </TabsContent>
                                ))}
                            </Tabs>
                            <FormField
                                control={form.control}
                                name="aiTripImageUrl"
                                render={({ field }) => (
                                    <SingleImageSelector 
                                        label="Planner Background Image"
                                        value={field.value as string}
                                        onChange={(url) => form.setValue("aiTripImageUrl", url, { shouldValidate: true })}
                                    />
                                )}
                            />
                        </CardContent>
                    </Card>

                    <div className="grid md:grid-cols-2 gap-8">
                        <Card className="p-6">
                            <h3 className="font-semibold text-lg flex items-center gap-2"><Bot className="h-5 w-5" /> Agent 1: The "Parser"</h3>
                            <p className="text-sm text-muted-foreground mb-4">Reads the user's initial text and converts it into structured data.</p>
                             <div className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="parserModel"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Parser Model</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                            <SelectContent>
                                                {availableModels.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormDescription>A fast model like Flash is recommended.</FormDescription>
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
                                        <FormControl><Textarea {...field} rows={15} className="font-mono text-xs" /></FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </Card>

                        <Card className="p-6">
                             <h3 className="font-semibold text-lg flex items-center gap-2"><Bot className="h-5 w-5" /> Agent 2: The "Architect"</h3>
                             <p className="text-sm text-muted-foreground mb-4">Takes the final structured form data and generates the detailed itinerary.</p>
                            <div className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="architectModel"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Architect Model</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                {availableModels.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormDescription>A powerful model like Pro is recommended.</FormDescription>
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
                                        <FormControl><Textarea {...field} rows={15} className="font-mono text-xs" /></FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </Card>
                    </div>
                </CardContent>
            </Card>


            <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving...' : 'Save Agent Settings'}
            </Button>
        </form>
      </Form>
    </div>
    </TooltipProvider>
  );
}
