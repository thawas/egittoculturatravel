'use client';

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
import { Tour, currencies, Currency } from '@/lib/definitions';
import { i18n } from '@/i18n-config';
import { saveTour } from '@/lib/actions';
import { useTransition } from 'react';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Define a schema for one language string
const localizedStringSchema = z.string().min(1, 'This field is required');

// Create an object schema for a multilingual field
const createLocalizedStringSchema = () => z.object(
  i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: localizedStringSchema }), {})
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
  slug: createLocalizedStringSchema(),
  description: createLocalizedStringSchema(),
  price: createLocalizedPriceSchema(),
  duration: z.string().min(1, 'Duration is required'),
  featuredImage: z.string().url('Must be a valid URL').or(z.literal('')),
  gallery: z.string().optional(),
});

type TourFormValues = z.infer<typeof formSchema>;

type TourFormProps = {
  tour?: Tour | null;
  onFormSubmit: () => void;
};

export default function TourForm({ tour, onFormSubmit }: TourFormProps) {
  const [isPending, startTransition] = useTransition();

  const defaultValues: TourFormValues = tour ? {
    title: tour.title,
    slug: tour.slug,
    description: tour.description,
    price: currencies.reduce((acc, curr) => ({...acc, [curr]: tour.price?.[curr]?.toString() || ''}), {} as {[key in Currency]: string}),
    duration: tour.duration,
    featuredImage: tour.featuredImage || '',
    gallery: tour.gallery?.join('\\n') || '',
  } : {
    title: { en: '', ar: '', fr: '', it: '' },
    slug: { en: '', ar: '', fr: '', it: '' },
    description: { en: '', ar: '', fr: '', it: '' },
    price: currencies.reduce((acc, curr) => ({...acc, [curr]: ''}), {} as {[key in Currency]: string}),
    duration: '',
    featuredImage: '',
    gallery: '',
  };

  const form = useForm<TourFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const processSubmit = (values: TourFormValues) => {
    startTransition(async () => {
        const formData = new FormData();
        Object.entries(values).forEach(([key, value]) => {
            if (typeof value === 'object' && value !== null) {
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
        
        <Tabs defaultValue="en" className="w-full">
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
                        name={`slug.${lang}`}
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Slug ({lang.toUpperCase()})</FormLabel>
                            <FormControl>
                                <Input placeholder={`tour-slug-in-${lang}`} {...field} />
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
        
        <FormField
          control={form.control}
          name="duration"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Duration</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 7 days, 6 nights" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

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


        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Tour'}</Button>
      </form>
    </Form>
  );
}
