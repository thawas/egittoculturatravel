
'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ParserOutput } from '@/lib/definitions';
import { Checkbox } from '@/components/ui/checkbox';
import { useState } from 'react';
import { Bot, Sparkles, MessageSquareQuote } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const availableInterests = ["History", "Food", "Nightlife", "Nature", "Adventure", "Art", "Shopping", "Kid-Friendly", "Relaxation"];

const formSchema = z.object({
  destination: z.string().nullable(),
  duration_days: z.coerce.number().nullable(),
  travel_month: z.string().nullable(),
  adults: z.coerce.number().nullable(),
  children: z.coerce.number().nullable(),
  budget_level: z.enum(["Budget", "Standard", "Luxury"]).nullable(),
  interests: z.array(z.string()),
  pace: z.enum(["Relaxed", "Moderate", "Packed"]).nullable(),
});

type BuilderFormValues = z.infer<typeof formSchema>;

interface ItineraryBuilderFormProps {
  initialData: ParserOutput;
  onSubmit: (data: BuilderFormValues) => void;
  dictionary: any;
  initialQuery: string;
}

export default function ItineraryBuilderForm({ initialData, onSubmit, dictionary, initialQuery }: ItineraryBuilderFormProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const form = useForm<BuilderFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ...initialData,
      interests: initialData.interests || [],
    },
  });

  return (
    <div className="container mx-auto py-12 px-4 max-w-2xl">
        <div className="text-center mb-8">
            <Bot className="h-12 w-12 mx-auto mb-4 text-primary" />
            <h1 className="text-3xl font-bold">Review Your Trip Details</h1>
            <p className="text-muted-foreground mt-2">Our planning agent has parsed your request. Please confirm or edit the details below before we build your custom itinerary.</p>
        </div>

        <Card className="mb-8 bg-muted/50 border-dashed">
            <CardContent className="p-6">
                <div className="flex items-start gap-4">
                    <MessageSquareQuote className="h-5 w-5 text-muted-foreground mt-1 shrink-0" />
                    <p className="text-muted-foreground italic">"{initialQuery}"</p>
                </div>
            </CardContent>
        </Card>

        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 bg-card p-8 rounded-lg shadow-lg border">
                 <div className="grid md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="destination" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Destination</FormLabel>
                            <FormControl><Input {...field} value={field.value || ''} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="duration_days" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Duration (in days)</FormLabel>
                            <FormControl><Input type="number" {...field} value={field.value || ''} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>
                 <FormField control={form.control} name="interests" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Interests</FormLabel>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {availableInterests.map(interest => (
                                <FormField key={interest} control={form.control} name="interests"
                                    render={({ field }) => (
                                         <FormItem key={interest} className="flex flex-row items-start space-x-3 space-y-0">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value?.includes(interest)}
                                                    onCheckedChange={(checked) => {
                                                        return checked
                                                        ? field.onChange([...(field.value || []), interest])
                                                        : field.onChange(field.value?.filter((value) => value !== interest))
                                                    }}
                                                />
                                            </FormControl>
                                            <FormLabel className="font-normal">{interest}</FormLabel>
                                        </FormItem>
                                    )}
                                />
                            ))}
                        </div>
                        <FormMessage />
                    </FormItem>
                 )} />

                <div className="text-center pt-2">
                     <Button type="button" variant="link" onClick={() => setShowAdvanced(!showAdvanced)}>
                        {showAdvanced ? 'Hide' : 'Show'} More Options
                    </Button>
                </div>
                

                {showAdvanced && (
                     <div className="space-y-6 border-t pt-6">
                         <div className="grid md:grid-cols-2 gap-6">
                            <FormField control={form.control} name="adults" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Number of Adults</FormLabel>
                                    <FormControl><Input type="number" {...field} value={field.value || ''} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="children" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Number of Children</FormLabel>
                                    <FormControl><Input type="number" {...field} value={field.value || ''} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                            <FormField control={form.control} name="travel_month" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Travel Month</FormLabel>
                                    <FormControl><Input {...field} value={field.value || ''} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                           <FormField control={form.control} name="budget_level" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Budget Level</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Select a budget" /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="Budget">Budget</SelectItem>
                                            <SelectItem value="Standard">Standard</SelectItem>
                                            <SelectItem value="Luxury">Luxury</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={form.control} name="pace" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Trip Pace</FormLabel>
                                     <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Select a pace" /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="Relaxed">Relaxed</SelectItem>
                                            <SelectItem value="Moderate">Moderate</SelectItem>
                                            <SelectItem value="Packed">Packed</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>
                    </div>
                )}
               
                <div className="text-center pt-4">
                    <Button type="submit" size="lg">
                        <Sparkles className="mr-2 h-5 w-5" />
                        Build My Itinerary
                    </Button>
                </div>
            </form>
        </Form>
    </div>
  );
}
