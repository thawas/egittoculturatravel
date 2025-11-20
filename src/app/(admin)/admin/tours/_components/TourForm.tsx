
'use client';

import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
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
import { Tour, Currency, Category, ItineraryItem, Language } from '@/lib/definitions';
import { saveTour } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getCategories, getLocalizationConfig } from '@/lib/data';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Trash2 } from 'lucide-react';
import Image from 'next/image';
import React from 'react';
import { i18n, Locale } from '@/i18n-config';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const createRequiredLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().min(1, 'This field is required') }), {})
);


const getFormSchema = (locales: string[]) => {
  const ItineraryItemSchema = z.object({
    day: z.number().min(1),
    title: createRequiredLocalizedStringSchema(locales),
    description: createOptionalLocalizedStringSchema(locales),
  });

  return z.object({
    title: createRequiredLocalizedStringSchema(locales),
    slug: z.string().min(1, 'Slug is required.'),
    description: createOptionalLocalizedStringSchema(locales),
    price: z.preprocess(
        (val) => (val === '' || val === null || val === undefined) ? undefined : Number(val),
        z.number({ invalid_type_error: 'Price must be a number' }).positive('Price must be a positive number').optional()
    ),
    duration_days: z.preprocess(
      (a) => a ? parseInt(z.string().parse(a), 10) : 0,
      z.number().min(0, 'Days must be a non-negative number').optional()
    ),
    duration_nights: z.preprocess(
      (a) => a ? parseInt(z.string().parse(a), 10) : 0,
      z.number().min(0, 'Nights must be a non-negative number').optional()
    ),
    imageUrl: z.string().url('Must be a valid URL').or(z.literal('')),
    gallery: z.string().optional(),
    itinerary: z.array(ItineraryItemSchema).optional(),
    categoryIds: z.array(z.string()).optional(),
    seo: z.object({
      title: createOptionalLocalizedStringSchema(locales),
      metaDescription: createOptionalLocalizedStringSchema(locales),
      keywords: createOptionalLocalizedStringSchema(locales),
    }).optional(),
    included: z.string().optional(),
    notIncluded: z.string().optional(),
  });
}

type TourFormProps = {
  tour?: Tour | null;
  onFormSubmit: (stay?: boolean) => void;
  onCancel: () => void;
};

export default function TourForm({ tour, onFormSubmit, onCancel }: TourFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [groupedCategories, setGroupedCategories] = useState<Record<string, Category[]>>({});
  const [loading, setLoading] = useState(true);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [currentLang, setCurrentLang] = useState<Locale>(i18n.defaultLocale);

  const locales = languages.map(l => l.code);
  const formSchema = getFormSchema(locales);
  type TourFormValues = z.infer<typeof formSchema>;

  const getEmptyLocalized = (value = '') => locales.reduce((acc, lang) => ({...acc, [lang]: value}), {});

  const form = useForm<TourFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {},
  });
  
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const [cats, localizationConfig] = await Promise.all([
          getCategories(),
          getLocalizationConfig()
      ]);
      
      const groups: Record<string, Category[]> = {};
      cats.forEach(cat => {
        const groupKey = (cat.slug || '').split('-')[0] || 'uncategorized';
        if (!groups[groupKey]) {
          groups[groupKey] = [];
        }
        groups[groupKey].push(cat);
      });

      setGroupedCategories(groups);
      const activeLanguages = localizationConfig?.languages || [];
      setLanguages(activeLanguages);
      setLoading(false);
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (loading) return;

    const availableLangs = languages.map(l => l.code);
    const getEmptyLocalized = (value = '') => availableLangs.reduce((acc, lang) => ({...acc, [lang]: value}), {});

    if (tour) {
        console.log("Raw tour data received by form:", tour);

        let itineraryData: ItineraryItem[] = [];
        if (tour.itinerary) {
            try {
                const parsed = typeof tour.itinerary === 'string'
                    ? JSON.parse(tour.itinerary)
                    : tour.itinerary;
                if (Array.isArray(parsed)) {
                    itineraryData = parsed;
                }
            } catch (e) {
                console.error("Failed to parse itinerary JSON:", e);
            }
        }
        
        const emptySeo = {
            title: getEmptyLocalized(),
            metaDescription: getEmptyLocalized(),
            keywords: getEmptyLocalized(),
        };

        const resetData: TourFormValues = {
            title: tour.title || getEmptyLocalized(),
            slug: tour.slug || '',
            description: tour.description || getEmptyLocalized(),
            price: tour.price || undefined,
            duration_days: tour.duration_days || 0,
            duration_nights: tour.duration_nights || 0,
            imageUrl: tour.imageUrl || '',
            gallery: Array.isArray(tour.gallery) ? tour.gallery.join('\n') : (tour.gallery || ''),
            itinerary: itineraryData.map(item => ({
                day: item.day,
                title: item.title || getEmptyLocalized(),
                description: item.description || getEmptyLocalized(),
            })),
            categoryIds: tour.categoryIds || [],
            seo: {
                title: tour.seo?.title || emptySeo.title,
                metaDescription: tour.seo?.metaDescription || emptySeo.metaDescription,
                keywords: tour.seo?.keywords || emptySeo.keywords,
            },
            included: Array.isArray(tour.included) ? tour.included.join('\n') : (tour.included || ''),
            notIncluded: Array.isArray(tour.notIncluded) ? tour.notIncluded.join('\n') : (tour.notIncluded || ''),
        };

        form.reset(resetData);
    } else {
        form.reset({
          title: getEmptyLocalized(),
          slug: '',
          description: getEmptyLocalized(),
          price: undefined,
          duration_days: 0,
          duration_nights: 0,
          imageUrl: '',
          gallery: '',
          itinerary: [],
          categoryIds: [],
          seo: {
            title: getEmptyLocalized(),
            metaDescription: getEmptyLocalized(),
            keywords: getEmptyLocalized(),
          },
          included: '',
          notIncluded: '',
        });
    }
  }, [tour, languages, loading, form]);


  const { fields: itineraryFields, append: appendItinerary, remove: removeItinerary } = useFieldArray({
    control: form.control,
    name: "itinerary",
  });

  const processSubmit = async (values: TourFormValues, stayOnPage: boolean = false) => {
    console.log("Submitting values:", values);
    
    setIsSaving(true);
    try {
      await saveTour(values, tour?.id);
      
      toast({
          title: "Success!",
          description: `Tour has been successfully ${tour ? 'updated' : 'created'}.`,
      });
      if (!stayOnPage) {
        onFormSubmit();
      }
    } catch (error) {
        console.error(error);
        toast({
            variant: "destructive",
            title: "Error Saving Tour",
            description: `An unexpected error occurred: ${(error as Error).message}`,
        });
    } finally {
        setIsSaving(false);
    }
  }

  const addItineraryDay = () => {
    appendItinerary({
      day: itineraryFields.length + 1,
      title: getEmptyLocalized(),
      description: getEmptyLocalized(),
    });
  };

  const requiredMarker = <span className="text-destructive">*</span>;
  const seoData = form.watch('seo');

  if (loading) {
    return <Skeleton className="w-full h-screen" />;
  }

  return (
    <Form {...form}>
      <form onSubmit={(e) => e.preventDefault()} className="space-y-8 pb-8">
        
        <Tabs defaultValue={languages[0]?.code} className="w-full" onValueChange={(val) => setCurrentLang(val as Locale)}>
            <TabsList>
                {languages.map(lang => (
                    <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
                ))}
            </TabsList>
            {languages.map(lang => (
                <TabsContent key={lang.code} value={lang.code} className="space-y-4 pt-4">
                    <FormField
                        control={form.control}
                        name={`title.${lang.code}`}
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Title ({lang.name}) {requiredMarker}</FormLabel>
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
            name='slug'
            render={({ field }) => (
                <FormItem>
                <FormLabel>Slug {requiredMarker}</FormLabel>
                <FormControl>
                    <Input placeholder='tour-slug-goes-here' {...field} value={field.value ?? ''} />
                </FormControl>
                <FormDescription>Unique URL-friendly identifier for the tour.</FormDescription>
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
              <FormLabel>Featured Image URL {requiredMarker}</FormLabel>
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
                                {languages.map(lang => (
                                    <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
                                ))}
                            </TabsList>
                            {languages.map(lang => (
                                <TabsContent key={lang.code} value={lang.code} className="space-y-4 pt-4">
                                     <FormField
                                        control={form.control}
                                        name={`itinerary.${index}.title.${lang.code}`}
                                        render={({ field }) => (
                                            <FormItem>
                                            <FormLabel>Title ({lang.name}) {requiredMarker}</FormLabel>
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
                {loading ? <Skeleton className="h-24 w-full" /> : 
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
                }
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
                        {languages.map(lang => (
                            <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
                        ))}
                    </TabsList>
                    {languages.map(lang => (
                        <TabsContent key={lang.code} value={lang.code} className="space-y-4 pt-4">
                            <FormField
                                control={form.control}
                                name={`seo.title.${lang.code}`}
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
                                name={`seo.metaDescription.${lang.code}`}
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
                                name={`seo.keywords.${lang.code}`}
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
                {/* --- DEBUGGING SECTION --- */}
                <div className="mt-6 p-4 border border-dashed border-red-500 bg-red-50 rounded-md">
                    <h3 className="font-bold text-red-700">Debug Info: Live Form SEO Data</h3>
                    <pre className="text-xs text-red-900 bg-white p-2 rounded mt-2 overflow-auto">
                        {JSON.stringify(seoData, null, 2)}
                    </pre>
                </div>
                {/* --- END DEBUGGING SECTION --- */}
            </CardContent>
        </Card>


        <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
            <Button onClick={form.handleSubmit((values) => processSubmit(values, true))} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save & Continue Editing'}
            </Button>
            <Button onClick={form.handleSubmit((values) => processSubmit(values, false))} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save and Close'}
            </Button>
        </div>
      </form>
    </Form>
  );
}

