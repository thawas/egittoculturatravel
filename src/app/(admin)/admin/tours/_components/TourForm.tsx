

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
import { Tour, Currency, currencies, Category } from '@/lib/definitions';
import { i18n, Locale } from '@/i18n-config';
import { saveTour } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getCategories } from '@/lib/data';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Trash2 } from 'lucide-react';

const localizedStringSchema = z.string().min(1, 'This field is required');
const optionalLocalizedStringSchema = z.string().optional();

const createLocalizedStringSchema = (optional = false) => z.object(
  i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: optional ? optionalLocalizedStringSchema : localizedStringSchema }), {})
);

const createLocalizedPriceSchema = () => z.object(
  currencies.reduce((acc, curr) => ({
    ...acc,
    [curr]: z.preprocess(
      (a) => a === '' || a === undefined || a === null ? null : parseFloat(z.string().parse(a)),
      z.number().positive('Price must be a positive number').nullable()
    )
  }), {})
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
  price: createLocalizedPriceSchema(),
  duration_days: z.preprocess(
    (a) => a ? parseInt(z.string().parse(a), 10) : 0,
    z.number().min(0, 'Days must be a non-negative number')
  ),
  duration_nights: z.preprocess(
    (a) => a ? parseInt(z.string().parse(a), 10) : 0,
    z.number().min(0, 'Nights must be a non-negative number')
  ),
  featuredImage: z.string().url('Must be a valid URL').or(z.literal('')),
  gallery: z.string().optional(),
  itinerary: z.array(ItineraryItemSchema).optional(),
  categoryIds: z.array(z.string()).optional(),
  seo: z.object({
    title: createLocalizedStringSchema(true),
    metaDescription: createLocalizedStringSchema(true),
    keywords: createLocalizedStringSchema(true),
  })
});

type TourFormValues = z.infer<typeof formSchema>;

type TourFormProps = {
  tour?: Tour | null;
  onFormSubmit: () => void;
};

export default function TourForm({ tour, onFormSubmit }: TourFormProps) {
  const [isPending, startTransition] = useTransition();
  const [groupedCategories, setGroupedCategories] = useState<Record<string, Category[]>>({});
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [currentLang, setCurrentLang] = useState<Locale>(i18n.defaultLocale);

  useEffect(() => {
    async function fetchCategories() {
      setLoadingCategories(true);
      const cats = await getCategories();
      
      const groups: Record<string, Category[]> = {};
      cats.forEach(cat => {
        // The slug is a single string like 'activity-culinary'
        const groupKey = (cat.slug || '').split('-')[0] || 'uncategorized';
        if (!groups[groupKey]) {
          groups[groupKey] = [];
        }
        groups[groupKey].push(cat);
      });

      setGroupedCategories(groups);
      setLoadingCategories(false);
    }
    fetchCategories();
  }, []);
  
  const defaultSeo = i18n.locales.reduce((acc, lang) => ({
      title: { ...acc.title, [lang]: '' },
      metaDescription: { ...acc.metaDescription, [lang]: '' },
      keywords: { ...acc.keywords, [lang]: '' },
  }), { title: {}, metaDescription: {}, keywords: {} });


  const defaultValues: TourFormValues = tour ? {
    title: tour.title || i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
    slug: tour.slug || '',
    description: tour.description || i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
    price: currencies.reduce((acc, curr) => ({...acc, [curr]: tour.price?.[curr] ?? null}), {} as any),
    duration_days: tour.duration_days || 0,
    duration_nights: tour.duration_nights || 0,
    featuredImage: tour.featuredImage || '',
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
    price: currencies.reduce((acc, curr) => ({...acc, [curr]: null}), {} as any),
    duration_days: 0,
    duration_nights: 0,
    featuredImage: '',
    gallery: '',
    itinerary: [],
    categoryIds: [],
    seo: defaultSeo,
  };

  const form = useForm<TourFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const { fields: itineraryFields, append: appendItinerary, remove: removeItinerary } = useFieldArray({
    control: form.control,
    name: "itinerary",
  });

  const processSubmit = (values: TourFormValues) => {
    startTransition(async () => {
        const formData = new FormData();
        
        Object.entries(values).forEach(([key, value]) => {
          if (value === undefined || value === null) return;
          
          if (key === 'itinerary' && Array.isArray(value)) {
              value.forEach((item, index) => {
                  formData.append(`itinerary[${index}].day`, String(item.day));
                  i18n.locales.forEach(lang => {
                      formData.append(`itinerary[${index}].title.${lang}`, item.title[lang] || '');
                      formData.append(`itinerary[${index}].description.${lang}`, item.description[lang] || '');
                  });
              });
          } else if (key === 'seo') {
                 Object.entries(value).forEach(([seoKey, seoValue]) => {
                    Object.entries(seoValue as any).forEach(([lang, seoLangValue]) => {
                        if (seoLangValue) {
                           formData.append(`seo.${seoKey}.${lang}`, String(seoLangValue));
                        }
                    });
                 });
            } else if (key === 'categoryIds') {
                (value as string[]).forEach((id, index) => {
                    formData.append(`categoryIds[${index}]`, id);
                });
            }
            else if (typeof value === 'object' && !Array.isArray(value)) {
                Object.entries(value).forEach(([subKey, subValue]) => {
                    if (subValue !== undefined && subValue !== null && subValue !== '') {
                         formData.append(`${key}.${subKey}`, String(subValue));
                    }
                });
            } else if (key === 'gallery') {
                const galleryUrls = (value as string).split('\n').filter(url => url.trim() !== '');
                galleryUrls.forEach((url, index) => {
                    formData.append(`gallery[${index}]`, url);
                });
            } else {
                 if (value !== '') {
                    formData.append(key, String(value));
                 }
            }
        });
        
        try {
            await saveTour(formData, tour?.id);
            toast({
                title: "Success",
                description: `Tour has been ${tour ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save tour.`,
            });
        }
    });
  }
  
  const addItineraryDay = () => {
    appendItinerary({
      day: itineraryFields.length + 1,
      title: i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
      description: i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
    });
  };


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8 pb-8">
        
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
                            <FormLabel>Title ({lang.toUpperCase()})</FormLabel>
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
                                <Textarea placeholder={`A brief description in ${lang}`} {...field} />
                            </FormControl>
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
                <FormLabel>Slug</FormLabel>
                <FormControl>
                    <Input placeholder='tour-slug-goes-here' {...field} />
                </FormControl>
                <FormDescription>Unique URL-friendly identifier for the tour.</FormDescription>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {currencies.map(currency => (
            <FormField
            key={currency}
            control={form.control}
            name={`price.${currency}`}
            render={({ field }) => (
                <FormItem>
                <FormLabel>Price ({currency.toUpperCase()})</FormLabel>
                <FormControl>
                    <Input type="number" step="0.01" placeholder="e.g., 499.99" {...field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        ))}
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
          name="featuredImage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Featured Image URL</FormLabel>
              <FormControl>
                <Input type="url" placeholder="https://example.com/image.jpg" {...field} />
              </FormControl>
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
                <FormDescription>Add day-by-day details for the tour.</FormDescription>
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
                                            <FormLabel>Title ({lang.toUpperCase()})</FormLabel>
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
                                                <Textarea placeholder={`Day ${index + 1} activities`} {...field} />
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
                                        <Input placeholder={`SEO title in ${lang}`} {...field} />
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
                                        <Textarea placeholder={`Meta description in ${lang}`} {...field} />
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
                                        <Input placeholder={`keyword1, keyword2, ...`} {...field} />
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


        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Tour'}</Button>
      </form>
    </Form>
  );
}
