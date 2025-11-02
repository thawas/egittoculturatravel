
'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import type { SiteSettings, TranslatableString } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';

const translatableStringSchema = z.object({
  id: z.string(),
  en: z.string().min(1, 'English value is required.'),
  ar: z.string().optional(),
  it: z.string().optional(),
});

const categorizationFormSchema = z.object({
  destinations: z.array(translatableStringSchema).optional(),
  activities: z.array(translatableStringSchema).optional(),
  tripTypes: z.array(translatableStringSchema).optional(),
  difficulties: z.array(translatableStringSchema).optional(),
});


type CategorizationFormValues = z.infer<typeof categorizationFormSchema>;

type CategorizationFormProps = {
  settings: SiteSettings;
};

export default function CategorizationForm({ settings }: CategorizationFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const languages = settings.languages || ['en'];
  
  const form = useForm<CategorizationFormValues>({
    resolver: zodResolver(categorizationFormSchema),
    defaultValues: {
      destinations: settings?.destinations || [],
      activities: settings?.activities || [],
      tripTypes: settings?.tripTypes || [],
      difficulties: settings?.difficulties || [],
    },
  });

  const { control, formState: { isSubmitting } } = form;

  const { fields: destinationFields, append: appendDestination, remove: removeDestination } = useFieldArray({ control, name: 'destinations' });
  const { fields: activityFields, append: appendActivity, remove: removeActivity } = useFieldArray({ control, name: 'activities' });
  const { fields: tripTypeFields, append: appendTripType, remove: removeTripType } = useFieldArray({ control, name: 'tripTypes' });
  const { fields: difficultyFields, append: appendDifficulty, remove: removeDifficulty } = useFieldArray({ control, name: 'difficulties' });

  async function onSubmit(values: CategorizationFormValues) {
    try {
      const settingsRef = doc(firestore, 'settings', 'site');
      
      const fillTranslations = (items: TranslatableString[] = []) => {
        return items.map(item => {
            const newItem = {...item};
            languages.forEach(lang => {
                if (!(newItem as any)[lang]) {
                    (newItem as any)[lang] = newItem.en;
                }
            });
            return newItem;
        });
      };

      const dataToSave = {
        destinations: fillTranslations(values.destinations),
        activities: fillTranslations(values.activities),
        tripTypes: fillTranslations(values.tripTypes),
        difficulties: fillTranslations(values.difficulties),
      }

      setDocumentNonBlocking(settingsRef, dataToSave, { merge: true });

      toast({
        title: 'Success!',
        description: 'Categorization settings updated successfully!',
      });
      router.refresh();
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: e.message || 'An unexpected error occurred.',
      });
    }
  }

  const createDefaultTranslatable = () => {
    const obj: any = { id: crypto.randomUUID() };
    languages.forEach(lang => obj[lang] = '');
    return obj;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        
        <Card>
            <CardHeader>
                <CardTitle>Destinations</CardTitle>
                <CardDescription>Manage the destinations that can be assigned to tours.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {destinationFields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <Button type="button" variant="destructive" size="icon" onClick={() => removeDestination(index)} className="absolute top-2 right-2 h-7 w-7">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {languages.map(lang => (
                                <FormField key={`${field.id}-${lang}`} control={form.control} name={`destinations.${index}.${lang}`} render={({ field: formField }) => (
                                    <FormItem>
                                        <FormLabel>Name ({lang.toUpperCase()})</FormLabel>
                                        <FormControl><Input {...formField} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            ))}
                        </div>
                    </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => appendDestination(createDefaultTranslatable())}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Destination
                </Button>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Activities</CardTitle>
                <CardDescription>Manage the activities that can be assigned to tours.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {activityFields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <Button type="button" variant="destructive" size="icon" onClick={() => removeActivity(index)} className="absolute top-2 right-2 h-7 w-7">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {languages.map(lang => (
                                <FormField key={`${field.id}-${lang}`} control={form.control} name={`activities.${index}.${lang}`} render={({ field: formField }) => (
                                    <FormItem>
                                        <FormLabel>Name ({lang.toUpperCase()})</FormLabel>
                                        <FormControl><Input {...formField} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            ))}
                        </div>
                    </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => appendActivity(createDefaultTranslatable())}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Activity
                </Button>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Trip Types</CardTitle>
                <CardDescription>Manage the trip types (e.g., Private, Group) that can be assigned to tours.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {tripTypeFields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <Button type="button" variant="destructive" size="icon" onClick={() => removeTripType(index)} className="absolute top-2 right-2 h-7 w-7">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {languages.map(lang => (
                                <FormField key={`${field.id}-${lang}`} control={form.control} name={`tripTypes.${index}.${lang}`} render={({ field: formField }) => (
                                    <FormItem>
                                        <FormLabel>Name ({lang.toUpperCase()})</FormLabel>
                                        <FormControl><Input {...formField} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            ))}
                        </div>
                    </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => appendTripType(createDefaultTranslatable())}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Trip Type
                </Button>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Difficulties</CardTitle>
                <CardDescription>Manage the difficulty levels (e.g., Easy, Moderate) that can be assigned to tours.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {difficultyFields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <Button type="button" variant="destructive" size="icon" onClick={() => removeDifficulty(index)} className="absolute top-2 right-2 h-7 w-7">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {languages.map(lang => (
                                <FormField key={`${field.id}-${lang}`} control={form.control} name={`difficulties.${index}.${lang}`} render={({ field: formField }) => (
                                    <FormItem>
                                        <FormLabel>Name ({lang.toUpperCase()})</FormLabel>
                                        <FormControl><Input {...formField} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            ))}
                        </div>
                    </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => appendDifficulty(createDefaultTranslatable())}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Difficulty
                </Button>
            </CardContent>
        </Card>
        
        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Categorization Settings'
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
