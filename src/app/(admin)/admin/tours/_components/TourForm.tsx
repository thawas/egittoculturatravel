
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

// Define a schema for one language string
const localizedStringSchema = z.string().min(1, 'This field is required');
const optionalLocalizedStringSchema = z.string().optional();

const createLocalizedStringSchema = (optional = false) => z.object(
  i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: optional ? optionalLocalizedStringSchema : localizedStringSchema }), {})
);

const createLocalizedPriceSchema = () => z.object(
  currencies.reduce((acc, curr) => ({
    ...acc,
    [curr]: z.preprocess(
      (a) => a ? parseFloat(z.string().parse(a)) : undefined,
      z.number().positive('Price must be a positive number').optional().nullable()
    )
  }), {})
);

const formSchema = z.object({
  title: createLocalizedStringSchema(),
  slug: z.string().min(1, 'Slug is required.'),
  description: createLocalizedStringSchema(),
  price: createLocalizedPriceSchema(),
  days: z.preprocess(
    (a) => a ? parseInt(z.string().parse(a), 10) : 0,
    z.number().min(0, 'Days must be a positive number')
  ),
  nights: z.preprocess(
    (a) => a ? parseInt(z.string().parse(a), 10) : 0,
    z.number().min(0, 'Nights must be a positive number')
  ),
  featuredImage: z.string().url('Must be a valid URL').or(z.literal('')),
  gallery: z.string().optional(),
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
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [currentLang, setCurrentLang] = useState<Locale>(i18n.defaultLocale);

  useEffect(() => {
    async function fetchCategories() {
      setLoadingCategories(true);
      const cats = await getCategories();
      setCategories(cats);
      setLoadingCategories(false);
    }
    fetchCategories();
  }, []);

  const defaultSeo = {
    title: i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
    metaDescription: i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
    keywords: i18n.locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {}),
  }

  const defaultValues: TourFormValues = tour ? {
    title: tour.title,
    slug: tour.slug,
    description: tour.description,
    price: currencies.reduce((acc, curr) => ({...acc, [curr]: tour.price?.[curr] ?? ''}), {} as any),
    days: tour.days || 0,
    nights: tour.nights || 0,
    featuredImage: tour.featuredImage || '',
    gallery: tour.gallery?.join('\\n') || '',
    categoryIds: tour.categoryIds || [],
    seo: tour.seo || defaultSeo,
  } : {
    title: { en: '', ar: '', fr: '', it: '' },
    slug: '',
    description: { en: '', ar: '', fr: '', it: '' },
    price: currencies.reduce((acc, curr) => ({...acc, [curr]: ''}), {} as any),
    days: 0,
    nights: 0,
    featuredImage: '',
    gallery: '',
    categoryIds: [],
    seo: defaultSeo,
  };

  const form = useForm<TourFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const processSubmit = (values: TourFormValues) => {
    startTransition(async () => {
        const formData = new FormData();
        
        Object.entries(values).forEach(([key, value]) => {
            if (key === 'seo') {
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
            else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                Object.entries(value).forEach(([subKey, subValue]) => {
                    if (subValue !== undefined && subValue !== null && subValue !== '') {
                         formData.append(`${key}.${subKey}`, String(subValue));
                    }
                });
            } else if (key === 'gallery') {
                const galleryUrls = (value as string).split('\\n').filter(url => url.trim() !== '');
                galleryUrls.forEach((url, index) => {
                    formData.append(`gallery[${index}]`, url);
                });
            } else {
                 if (value !== undefined && value !== null && value !== '') {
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
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save tour.`,
            });
        }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
        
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
              name="days"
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
              name="nights"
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
                <CardTitle>Categories</CardTitle>
                <FormDescription>Select categories for this tour.</FormDescription>
            </CardHeader>
            <CardContent>
                <FormField
                control={form.control}
                name="categoryIds"
                render={() => (
                    <FormItem>
                    {loadingCategories ? <Skeleton className="h-24 w-full" /> : 
                        categories.map(cat => (
                           <FormField
                            key={cat.id}
                            control={form.control}
                            name="categoryIds"
                            render={({ field }) => {
                                return (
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
                                            )
                                        }}
                                    />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                        {cat.name[currentLang] || cat.name[i18n.defaultLocale]}
                                    </FormLabel>
                                </FormItem>
                                )
                            }}
                            />
                        ))
                    }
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
