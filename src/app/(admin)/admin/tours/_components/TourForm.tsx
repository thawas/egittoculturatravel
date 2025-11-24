
'use client';

import { useEffect, useState, useRef } from 'react';
import { useForm, useFieldArray, FieldErrors } from 'react-hook-form';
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tour, Category, ItineraryItem, Language } from '@/lib/definitions';
import { saveTour } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Trash2 } from 'lucide-react';
import Image from 'next/image';
import React from 'react';
import { i18n, Locale } from '@/i18n-config';


const createLocalizedSchema = (locales: string[], isRequired: boolean) => {
    const schema = locales.reduce((acc, lang) => {
        const fieldSchema = z.string();
        if (isRequired && lang === i18n.defaultLocale) {
            return { ...acc, [lang]: fieldSchema.min(1, 'This field is required') };
        }
        return { ...acc, [lang]: fieldSchema.optional().or(z.literal('')) };
    }, {});
    return z.object(schema);
};

const getFormSchema = (locales: string[]) => {
  const ItineraryItemSchema = z.object({
    day: z.number().min(1),
    title: createLocalizedSchema(locales, true),
    description: createLocalizedSchema(locales, false),
  });

  return z.object({
    title: createLocalizedSchema(locales, true),
    slug: z.string().min(1, 'Slug is required.'),
    description: createLocalizedSchema(locales, false),
    price: z.preprocess(
        (val) => (val === '' || val === null || val === undefined) ? undefined : Number(val),
        z.number({ invalid_type_error: 'Price must be a number' }).positive('Price must be a positive number').optional()
    ),
    duration_days: z.preprocess(
      (val) => (val === '' || val === null || val === undefined) ? undefined : Number(val),
      z.number({ invalid_type_error: "Days must be a number." }).min(0, 'Days must be a non-negative number').optional()
    ),
    duration_nights: z.preprocess(
      (val) => (val === '' || val === null || val === undefined) ? undefined : Number(val),
      z.number({ invalid_type_error: "Nights must be a number." }).min(0, 'Nights must be a non-negative number').optional()
    ),
    imageUrl: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
    gallery: z.string().optional(),
    itinerary: z.array(ItineraryItemSchema).optional(),
    categoryIds: z.array(z.string()).optional(),
    metaTitle: createLocalizedSchema(locales, false),
    metaDescription: createLocalizedSchema(locales, false),
    keywords: createLocalizedSchema(locales, false),
    included: z.string().optional(),
    notIncluded: z.string().optional(),
  });
}

type TourFormProps = {
  tour?: Tour | null;
  allCategories: Category[];
  languages: Language[];
  onFormSubmit: (stay?: boolean) => void;
  onCancel: () => void;
};

const generateErrorMessages = (errors: FieldErrors<any>, path: string = ''): string[] => {
    return Object.keys(errors).reduce((acc: string[], key) => {
        const error = errors[key];
        const newPath = path ? `${path}.${key}` : key;

        if (error) {
            if (error.message) {
                acc.push(`${newPath}: ${error.message}`);
            } else if (typeof error === 'object' && !Array.isArray(error)) {
                // Recursively call for nested objects (like localized fields)
                acc.push(...generateErrorMessages(error, newPath));
            } else if (Array.isArray(error)) {
                // Handle arrays of errors (like in FieldArray)
                error.forEach((item, index) => {
                    if (item) {
                       acc.push(...generateErrorMessages(item, `${newPath}[${index}]`));
                    }
                });
            }
        }
        return acc;
    }, []);
};


export default function TourForm({ tour, onFormSubmit, onCancel, allCategories, languages }: TourFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [groupedCategories, setGroupedCategories] = useState<Record<string, Category[]>>({});
  const [currentLang, setCurrentLang] = useState<Locale>(i18n.defaultLocale);
  const formRef = useRef<HTMLFormElement>(null);

  const locales = languages.filter(Boolean).map(l => l.code);
  const formSchema = getFormSchema(locales);
  type TourFormValues = z.infer<typeof formSchema>;

  const form = useForm<TourFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {},
  });
  
  useEffect(() => {
    const groups: Record<string, Category[]> = {};
    allCategories.forEach(cat => {
      const groupKey = (cat.slug || '').split('-')[0] || 'uncategorized';
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(cat);
    });
    setGroupedCategories(groups);
  }, [allCategories]);

 useEffect(() => {
    if (!languages || languages.some(l => !l)) return;
    
    const availableLangs = languages.map(l => l.code);

    const getEmptyLocalized = (fallbackValue: any = ''): { [key: string]: string } => {
        return availableLangs.reduce((acc, lang) => {
            acc[lang] = fallbackValue;
            return acc;
        }, {} as { [key: string]: string });
    };

    const getSafeLocalized = (source: any) => {
        const fallback = getEmptyLocalized('');
        if (!source || typeof source !== 'object' || source === null) {
            return fallback;
        }
        return availableLangs.reduce((acc, lang) => {
            acc[lang] = source[lang] || '';
            return acc;
        }, {} as { [key: string]: string });
    };
    
    let itineraryData: ItineraryItem[] = [];
    if (tour?.itinerary) {
      try {
        const parsed = typeof tour.itinerary === 'string' ? JSON.parse(tour.itinerary) : tour.itinerary;
        if (Array.isArray(parsed)) {
            itineraryData = parsed;
        }
      } catch (e) {
          console.error("Failed to parse itinerary JSON:", e);
      }
    }
    
    const defaultValues: TourFormValues = {
        title: getSafeLocalized(tour?.title),
        slug: tour?.slug || '',
        description: getSafeLocalized(tour?.description),
        price: tour?.price,
        duration_days: tour?.duration_days,
        duration_nights: tour?.duration_nights,
        imageUrl: tour?.imageUrl || '',
        gallery: Array.isArray(tour?.gallery) ? tour.gallery.join('\n') : (tour?.gallery || ''),
        itinerary: itineraryData.map(item => ({
            day: item.day,
            title: getSafeLocalized(item.title),
            description: getSafeLocalized(item.description),
        })),
        categoryIds: tour?.categoryIds || [],
        metaTitle: getSafeLocalized(tour?.metaTitle),
        metaDescription: getSafeLocalized(tour?.metaDescription),
        keywords: getSafeLocalized(tour?.keywords),
        included: Array.isArray(tour?.included) ? tour.included.join('\n') : (tour?.included || ''),
        notIncluded: Array.isArray(tour?.notIncluded) ? tour.notIncluded.join('\n') : (tour?.notIncluded || ''),
    };
    
    form.reset(defaultValues);
  }, [tour, languages, form]);


  const { fields: itineraryFields, append: appendItinerary, remove: removeItinerary } = useFieldArray({
    control: form.control,
    name: "itinerary",
  });

  const processSubmit = async (values: TourFormValues) => {
    setIsSaving(true);
    try {
      await saveTour(values, tour?.id);
      toast({
          title: "Success!",
          description: `Tour has been successfully ${tour ? 'updated' : 'created'}.`,
      });
       return true; 
    } catch (error) {
        console.error("Save failed in processSubmit:", error);
        toast({
            variant: "destructive",
            title: "Save Failed",
            description: (
                <div>
                    <p>Could not save the tour:</p>
                    <p className="font-mono text-xs mt-2 p-2 bg-muted rounded">{(error as Error).message}</p>
                </div>
            )
        });
        return false;
    } finally {
        setIsSaving(false);
    }
  }

  const handleSave = async (stayOnPage: boolean) => {
    const isValid = await form.trigger();
    if (isValid) {
        const success = await processSubmit(form.getValues());
        if (success) {
            onFormSubmit(stayOnPage);
        }
    } else {
        const errors = form.formState.errors;
        const errorMessages = generateErrorMessages(errors);

        toast({
            variant: "destructive",
            title: "Validation Error",
            description: (
                <div>
                    <p>Please fix the following errors:</p>
                    <ul className="list-disc pl-5 mt-2 text-xs font-mono">
                        {errorMessages.map((msg, i) => <li key={i}>{msg}</li>)}
                    </ul>
                </div>
            )
        });

        const firstErrorKey = errorMessages[0]?.split(':')[0];
        if (firstErrorKey) {
            const fieldNameParts = firstErrorKey.split('.');
            const langPart = languages.filter(Boolean).find(l => fieldNameParts.includes(l.code));
            if (langPart) {
                setCurrentLang(langPart.code as Locale);
            }
             setTimeout(() => {
                const element = formRef.current?.querySelector(`[name="${firstErrorKey}"]`);
                element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
             }, 100);
        }
    }
  };


  const addItineraryDay = () => {
    const newDay = {
      day: itineraryFields.length + 1,
      title: {},
      description: {},
    };
    locales.forEach(lang => {
        newDay.title[lang] = '';
        newDay.description[lang] = '';
    })
    appendItinerary(newDay as any);
  };

  const requiredMarker = <span className="text-destructive">*</span>;

  if (!languages || languages.length === 0 || languages.some(l => !l)) {
    return <Skeleton className="w-full h-screen" />;
  }

  return (
    <Form {...form}>
      <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="space-y-8 pb-8">
        
        <Tabs value={currentLang} onValueChange={(val) => setCurrentLang(val as Locale)} className="w-full">
            <TabsList>
                {languages.filter(Boolean).map(lang => (
                    <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
                ))}
            </TabsList>
            {languages.filter(Boolean).map(lang => (
                <TabsContent key={lang.code} value={lang.code} className="space-y-4 pt-4">
                    <FormField
                        control={form.control}
                        name={`title.${lang.code}`}
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Title ({lang.name}) {lang.code === i18n.defaultLocale && requiredMarker}</FormLabel>
                            <FormControl>
                                <Input placeholder={`Tour title in ${lang.name}`} {...field} value={field.value ?? ''} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name={`description.${lang.code}`}
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Description ({lang.name})</FormLabel>
                            <FormControl>
                                <Textarea placeholder={`A brief description in ${lang.name}`} {...field} rows={10} value={field.value ?? ''} />
                            </FormControl>
                             <FormDescription>
                                Markdown is supported for rich text formatting.
                            </FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </TabsContent>
            ))}
        </Tabs>
        
        <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Slug {requiredMarker}</FormLabel>
                <FormControl>
                    <Input placeholder="unique-tour-slug" {...field} value={field.value ?? ''} disabled={!!tour} />
                </FormControl>
                 <FormDescription>
                    Must be unique. This is used in the URL.
                </FormDescription>
                <FormMessage />
                </FormItem>
            )}
        />

        <Card>
            <CardHeader><CardTitle>Pricing</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Price (USD)</FormLabel>
                            <FormControl>
                                <Input
                                    type="number"
                                    step="0.01"
                                    placeholder="0.00"
                                    {...field}
                                    value={field.value ?? ''}
                                />
                            </FormControl>
                            <FormDescription>Base price in USD.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="duration_days"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Days</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 7" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="duration_nights"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nights</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 6" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
        
        <FormField
          control={form.control}
          name="imageUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Featured Image URL</FormLabel>
              <FormControl>
                <Input type="url" placeholder="https://example.com/image.jpg" {...field} value={field.value ?? ''} />
              </FormControl>
               {field.value && <Image src={field.value} alt="Featured image preview" width={200} height={120} className="mt-2 rounded-md object-cover" />}
              <FormDescription>
                Provide a full URL for the main tour image.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="gallery"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Image Gallery</FormLabel>
              <FormControl>
                <Textarea placeholder="Enter one image URL per line" {...field} rows={5} value={field.value ?? ''} />
              </FormControl>
              <FormDescription>
                Paste image URLs, each on a new line.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="included"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Included</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter one item per line" {...field} rows={7} value={field.value ?? ''} />
                  </FormControl>
                  <FormDescription>List of items included in the tour price.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notIncluded"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Not Included</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter one item per line" {...field} rows={7} value={field.value ?? ''} />
                  </FormControl>
                  <FormDescription>List of items not included in the tour price.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
        
        <Card>
            <CardHeader>
                <CardTitle>Itinerary</CardTitle>
                <FormDescription>Add day-by-day details for the tour. Markdown supported.</FormDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {itineraryFields.map((field, index) => (
                <Card key={field.id} className="p-4 relative">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                             <h4 className="font-semibold">Day {index + 1}</h4>
                             <Button type="button" variant="ghost" size="icon" onClick={() => removeItinerary(index)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                        </div>
                        <FormField
                            control={form.control}
                            name={`itinerary.${index}.day`}
                            render={({ field }) => (
                            <FormItem hidden>
                                <FormControl>
                                <Input type="hidden" {...field} value={field.value ?? ''} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                         <Tabs defaultValue={languages[0]?.code} className="w-full">
                            <TabsList>
                                {languages.filter(Boolean).map(lang => (
                                    <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
                                ))}
                            </TabsList>
                            {languages.filter(Boolean).map(lang => (
                                <TabsContent key={lang.code} value={lang.code} className="space-y-4 pt-4">
                                     <FormField
                                        control={form.control}
                                        name={`itinerary.${index}.title.${lang.code}`}
                                        render={({ field }) => (
                                            <FormItem>
                                            <FormLabel>Title ({lang.name}) {lang.code === i18n.defaultLocale && requiredMarker}</FormLabel>
                                            <FormControl>
                                                <Input placeholder={`Day ${index + 1} title`} {...field} value={field.value ?? ''} />
                                            </FormControl>
                                            <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <FormField
                                        control={form.control}
                                        name={`itinerary.${index}.description.${lang.code}`}
                                        render={({ field }) => (
                                            <FormItem>
                                            <FormLabel>Description ({lang.name})</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder={`Day ${index + 1} activities`} {...field} rows={5} value={field.value ?? ''} />
                                            </FormControl>
                                            <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </TabsContent>
                            ))}
                        </Tabs>
                    </div>
                </Card>
                ))}
                 <Button type="button" variant="outline" onClick={addItineraryDay}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Itinerary Day
                </Button>
            </CardContent>
        </Card>


         <Card>
            <CardHeader>
                <CardTitle>Categories</CardTitle>
                <FormDescription>Select categories for this tour.</FormDescription>
            </CardHeader>
            <CardContent>
                <FormField
                    control={form.control}
                    name="categoryIds"
                    render={() => (
                        <FormItem className="space-y-4">
                            {Object.entries(groupedCategories).map(([groupName, cats]) => (
                                <div key={groupName}>
                                    <h3 className="font-semibold capitalize mb-2">{groupName.replace(/([A-Z])/g, ' $1')}</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {cats.map(cat => (
                                            <FormField
                                                key={cat.id}
                                                control={form.control}
                                                name="categoryIds"
                                                render={({ field }) => (
                                                    <FormItem
                                                        key={cat.id}
                                                        className="flex flex-row items-start space-x-3 space-y-0"
                                                    >
                                                        <FormControl>
                                                            <Checkbox
                                                                checked={field.value?.includes(cat.id)}
                                                                onCheckedChange={(checked) => {
                                                                    return checked
                                                                        ? field.onChange([...(field.value || []), cat.id])
                                                                        : field.onChange(
                                                                            field.value?.filter(
                                                                                (value) => value !== cat.id
                                                                            )
                                                                        );
                                                                }}
                                                            />
                                                        </FormControl>
                                                        <FormLabel className="font-normal">
                                                            {cat.name?.[currentLang] || cat.name?.[i18n.defaultLocale]}
                                                        </FormLabel>
                                                    </FormItem>
                                                )}
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>SEO Details</CardTitle>
                <FormDescription>Fill in the SEO details for better search engine visibility.</FormDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue={languages[0]?.code} className="w-full">
                    <TabsList>
                        {languages.filter(Boolean).map(lang => (
                            <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
                        ))}
                    </TabsList>
                    {languages.filter(Boolean).map(lang => (
                        <TabsContent key={`seo-${lang.code}`} value={lang.code} className="space-y-4 pt-4">
                            <FormField
                                control={form.control}
                                name={`metaTitle.${lang.code}`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>SEO Title ({lang.name})</FormLabel>
                                    <FormControl>
                                        <Input placeholder={`SEO title in ${lang.name}`} {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`metaDescription.${lang.code}`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Meta Description ({lang.name})</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder={`Meta description in ${lang.name}`} {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`keywords.${lang.code}`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Keywords ({lang.name})</FormLabel>
                                    <FormControl>
                                        <Input placeholder={`keyword1, keyword2, ...`} {...field} value={field.value || ''} />
                                    </FormControl>
                                     <FormDescription>
                                        Comma-separated keywords.
                                    </FormDescription>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </TabsContent>
                    ))}
                </Tabs>
            </CardContent>
        </Card>


        <div className="flex justify-end gap-2 fixed bottom-0 right-0 p-4 bg-background/80 backdrop-blur-sm w-full md:w-[calc(100%-1rem-var(--sidebar-width))] border-t">
            <Button variant="outline" type="button" onClick={onCancel} disabled={isSaving}>Cancel</Button>
            <Button type="button" onClick={() => handleSave(true)} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save & Continue Editing'}
            </Button>
            <Button type="button" onClick={() => handleSave(false)} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save and Close'}
            </Button>
        </div>
      </form>
    </Form>
  );
}
    

    
