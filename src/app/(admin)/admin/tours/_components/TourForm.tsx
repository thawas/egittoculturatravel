
'use client';

import { useEffect, useState, useTransition } from 'react';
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
import { Tour, Currency, Category, ItineraryItem, LocalizationConfig } from '@/lib/definitions';
import { i18n, Locale } from '@/i18n-config';
import { saveTour } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getCategories, getLocalizationConfig } from '@/lib/data';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Trash2 } from 'lucide-react';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const localizedStringSchema = z.string().min(1, 'This field is required');
const optionalLocalizedStringSchema = z.string().optional();

const createLocalizedStringSchema = (optional = false) => z.object(
  i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: optional ? optionalLocalizedStringSchema : localizedStringSchema }), {})
);

const ItineraryItemSchema = z.object({
  day: z.number().min(1),
  title: createLocalizedStringSchema(),
  description: createLocalizedStringSchema(),
});


const formSchema = z.object({
  title: createLocalizedStringSchema(),
  slug: z.string().min(1, 'Slug is required.'),
  description: createLocalizedStringSchema(),
  price: z.preprocess(
      (val) => (val === '' || val === null || val === undefined) ? undefined : Number(val),
      z.number({ invalid_type_error: 'Price must be a number' }).positive('Price must be a positive number').optional().nullable()
  ),
  currency: z.string().optional().nullable(),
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
    title: createLocalizedStringSchema(true),
    metaDescription: createLocalizedStringSchema(true),
    keywords: createLocalizedStringSchema(true),
  }).optional()
});

type TourFormValues = z.infer<typeof formSchema>;

type TourFormProps = {
  tour?: Tour | null;
  onFormSubmit: (stay?: boolean) => void;
  onCancel: () => void;
};

export default function TourForm({ tour, onFormSubmit, onCancel }: TourFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [groupedCategories, setGroupedCategories] = useState<Record<string, Category[]>>({});
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [currentLang, setCurrentLang] = useState<Locale>(i18n.defaultLocale);
  const [localizationConfig, setLocalizationConfig] = useState<LocalizationConfig | null>(null);

  useEffect(() => {
    async function fetchData() {
      setLoadingCategories(true);
      const [cats, locConfig] = await Promise.all([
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
      setLocalizationConfig(locConfig);
      setLoadingCategories(false);
    }
    fetchData();
  }, []);
  
  const defaultSeo = i18n.locales.reduce((acc, lang) => ({
      title: { ...acc.title, [lang]: '' },
      metaDescription: { ...acc.metaDescription, [lang]: '' },
      keywords: { ...acc.keywords, [lang]: '' },
  }), { title: {}, metaDescription: {}, keywords: {} });

  const firstPriceEntry = tour?.price ? Object.entries(tour.price).find(([, value]) => value !== null && value !== undefined) : undefined;

  const defaultValues: Partial<TourFormValues> = tour ? {
    title: tour.title || i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
    slug: tour.slug || '',
    description: tour.description || i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
    price: firstPriceEntry ? firstPriceEntry[1] : undefined,
    currency: firstPriceEntry ? firstPriceEntry[0] : (localizationConfig?.currencies?.[0]?.code || ''),
    duration_days: tour.duration_days,
    duration_nights: tour.duration_nights,
    imageUrl: tour.imageUrl || '',
    gallery: tour.gallery?.join('\n') || '',
    itinerary: Array.isArray(tour.itinerary) ? tour.itinerary.map(item => ({
        ...item,
        day: item.day || 0,
        title: item.title || i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
        description: item.description || i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
    })) : [],
    categoryIds: tour.categoryIds || [],
    seo: tour.seo || defaultSeo,
  } : {
    title: i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
    slug: '',
    description: i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
    price: undefined,
    currency: localizationConfig?.currencies?.[0]?.code,
    duration_days: 0,
    duration_nights: 0,
    imageUrl: '',
    gallery: '',
    itinerary: [],
    categoryIds: [],
    seo: defaultSeo,
  };

  const form = useForm<TourFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  useEffect(() => {
    if (tour || localizationConfig) {
      const firstPriceEntry = tour?.price ? Object.entries(tour.price).find(([, value]) => value !== null && value !== undefined) : undefined;
      form.reset({
        ...defaultValues,
        price: firstPriceEntry ? firstPriceEntry[1] : undefined,
        currency: firstPriceEntry ? firstPriceEntry[0] : (localizationConfig?.currencies?.[0]?.code || ''),
      });
    }
  }, [tour, localizationConfig, form.reset]);


  const { fields: itineraryFields, append: appendItinerary, remove: removeItinerary } = useFieldArray({
    control: form.control,
    name: "itinerary",
  });

  const processSubmit = async (values: TourFormValues, stayOnPage: boolean = false) => {
    setIsSaving(true);
    try {
      const priceObject: { [key: string]: number | null } = {};
      if (values.currency && (values.price !== null && values.price !== undefined)) {
          priceObject[values.currency] = values.price;
      }

      const submissionData: Partial<Tour> = {
        ...values,
        price: priceObject,
      }

      await saveTour(submissionData, tour?.id);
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
            description: `An unexpected error occurred. Please try again.`,
        });
    } finally {
        setIsSaving(false);
    }
  }

  const addItineraryDay = () => {
    appendItinerary({
      day: itineraryFields.length + 1,
      title: i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
      description: i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
    });
  };

  const requiredMarker = <span className="text-destructive">*</span>;

  return (
    <Form {...form}>
      <form onSubmit={(e) => e.preventDefault()} className="space-y-8 pb-8">
        
        <Tabs defaultValue={i18n.defaultLocale} className="w-full" onValueChange={(val) => setCurrentLang(val as Locale)}>
            <TabsList>
                {i18n.locales.map(lang => (
                    <TabsTrigger key={lang} value={lang}>{lang.toUpperCase()}</TabsTrigger>
                ))}
            </TabsList>
            {i18n.locales.map(lang => (
                <TabsContent key={lang} value={lang} className="space-y-4 pt-4">
                    <FormField
                        control={form.control}
                        name={`title.${lang}`}
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Title ({lang.toUpperCase()}) {requiredMarker}</FormLabel>
                            <FormControl>
                                <Input placeholder={`Tour title in ${lang}`} {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name={`description.${lang}`}
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Description ({lang.toUpperCase()})</FormLabel>
                            <FormControl>
                                <Textarea placeholder={`A brief description in ${lang}`} {...field} rows={10}/>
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
                    <Input placeholder='tour-slug-goes-here' {...field} />
                </FormControl>
                <FormDescription>Unique URL-friendly identifier for the tour.</FormDescription>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Price</FormLabel>
                <FormControl>
                    <Input type="number" step="0.01" placeholder="e.g., 499.99" {...field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
              control={form.control}
              name="currency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Currency</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ''} >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a currency" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {loadingCategories ? <SelectItem value="loading" disabled>Loading...</SelectItem> : 
                        (localizationConfig?.currencies || []).map((c) => (
                        <SelectItem key={c.code} value={c.code}>
                          {c.code.toUpperCase()} ({c.symbol})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>

        <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="duration_days"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Days</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 7" {...field} />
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
                    <Input type="number" placeholder="e.g., 6" {...field} />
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
                <Input type="url" placeholder="https://example.com/image.jpg" {...field} />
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
                <Textarea placeholder="Enter one image URL per line" {...field} rows={5}/>
              </FormControl>
              <FormDescription>
                Paste image URLs, each on a new line.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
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
                                <Input type="hidden" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                         <Tabs defaultValue={i18n.defaultLocale} className="w-full">
                            <TabsList>
                                {i18n.locales.map(lang => (
                                    <TabsTrigger key={lang} value={lang}>{lang.toUpperCase()}</TabsTrigger>
                                ))}
                            </TabsList>
                            {i18n.locales.map(lang => (
                                <TabsContent key={lang} value={lang} className="space-y-4 pt-4">
                                     <FormField
                                        control={form.control}
                                        name={`itinerary.${index}.title.${lang}`}
                                        render={({ field }) => (
                                            <FormItem>
                                            <FormLabel>Title ({lang.toUpperCase()}) {requiredMarker}</FormLabel>
                                            <FormControl>
                                                <Input placeholder={`Day ${index + 1} title`} {...field} />
                                            </FormControl>
                                            <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <FormField
                                        control={form.control}
                                        name={`itinerary.${index}.description.${lang}`}
                                        render={({ field }) => (
                                            <FormItem>
                                            <FormLabel>Description ({lang.toUpperCase()})</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder={`Day ${index + 1} activities`} {...field} rows={5} />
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
                {loadingCategories ? <Skeleton className="h-24 w-full" /> : 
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
                <Tabs defaultValue={i18n.defaultLocale} className="w-full">
                    <TabsList>
                        {i18n.locales.map(lang => (
                            <TabsTrigger key={lang} value={lang}>{lang.toUpperCase()}</TabsTrigger>
                        ))}
                    </TabsList>
                    {i18n.locales.map(lang => (
                        <TabsContent key={lang} value={lang} className="space-y-4 pt-4">
                            <FormField
                                control={form.control}
                                name={`seo.title.${lang}`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>SEO Title ({lang.toUpperCase()})</FormLabel>
                                    <FormControl>
                                        <Input placeholder={`SEO title in ${lang}`} {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`seo.metaDescription.${lang}`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Meta Description ({lang.toUpperCase()})</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder={`Meta description in ${lang}`} {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`seo.keywords.${lang}`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Keywords ({lang.toUpperCase()})</FormLabel>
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
