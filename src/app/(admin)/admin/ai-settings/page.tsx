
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
import { BrainCircuit } from 'lucide-react';

const defaultParserPrompt = `You are a Travel Data Extraction Agent. Your goal is to extract travel details from unstructured user text into a strict JSON format to pre-fill a form.

Rules:
1. Analyze the user's input.
2. Map details to the following JSON schema.
3. If information is missing, use "null". Do NOT guess or hallucinate specific dates if not mentioned.
4. If the user mentions a vague time (e.g., "Next Summer"), estimate the month based on the current date (Assume current date is {{current_date}}).

Output Schema (JSON Only):
{
  "destination": "string",
  "duration_days": number or null,
  "travel_month": "string or null",
  "travelers_count": number,
  "budget_level": "Budget" | "Standard" | "Luxury" | null,
  "interests": ["string", "string"],
  "pace": "Relaxed" | "Moderate" | "Packed" | null
}`;

const defaultArchitectPrompt = `You are an expert Travel Architect and Local Guide. You do not just list places; you curate experiences. You are designing a detailed itinerary based on the user's verified constraints.

Tone: Professional, enthusiastic, and highly practical.

Instructions:
1. Feasibility Check: Ensure travel times between locations are realistic. Do not schedule a morning in Rome and a lunch in Venice unless the train times match.
2. Personalization: Prioritize the user's specific "Interests" tags.
3. Structure: Return the response in a structured JSON format so my frontend can render it beautifully.

Input Data:
{{JSON_FROM_USER_FORM}}

Output Format (JSON):
{
  "trip_title": "string",
  "summary": "string (2-3 sentences)",
  "estimated_total_cost": "string",
  "itinerary": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "theme": "string (e.g., Arrival & Downtown)",
      "activities": [
        {
          "time_of_day": "Morning",
          "activity_name": "string",
          "description": "string",
          "location_coordinates": "lat,long", 
          "duration": "string",
          "tip": "string (e.g., 'Buy tickets in advance')"
        },
        ... (Afternoon, Evening)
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
    { id: 'gemini-1.5-pro-latest', name: 'Gemini 1.5 Pro (Recommended)' },
    { id: 'gemini-pro', name: 'Gemini Pro' },
    { id: 'gemini-1.5-flash-latest', name: 'Gemini 1.5 Flash (Fast)' },
];

export default function AISettingsPage() {
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const form = useForm<AISettingsFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        isEnabled: true,
        parserModel: 'gemini-1.5-flash-latest',
        parserPrompt: defaultParserPrompt,
        architectModel: 'gemini-1.5-pro-latest',
        architectPrompt: defaultArchitectPrompt,
    },
  });

  useEffect(() => {
    startTransition(async () => {
      setLoading(true);
      const settings = await getDocument<AIPromptSettings>('settings', 'aiPrompts');
      if (settings) {
        form.reset({
            isEnabled: settings.isEnabled ?? true,
            parserModel: settings.parserModel || 'gemini-1.5-flash-latest',
            parserPrompt: settings.parserPrompt || defaultParserPrompt,
            architectModel: settings.architectModel || 'gemini-1.5-pro-latest',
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
          description: 'AI settings have been updated.',
        });
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: `Failed to save AI settings: ${(error as Error).message}`,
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
            <h1 className="text-3xl font-bold">AI Trip Planner Settings</h1>
            <p className="text-muted-foreground mt-2">
                Configure the models and prompts for the AI-powered trip planning feature.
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
                    <FormLabel className="text-base">Enable AI Trip Planner</FormLabel>
                    <FormDescription>
                        Turn the entire AI trip planning feature on or off for all users.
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
                {isPending ? 'Saving...' : 'Save AI Settings'}
            </Button>
        </form>
      </Form>
    </div>
  );
}

    