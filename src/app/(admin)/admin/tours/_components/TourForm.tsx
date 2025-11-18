'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tour } from '@/lib/definitions';
import { i18n } from '@/i18n-config';

// Define a schema for one language
const localizedStringSchema = z.string().min(1, 'This field is required');

// Define the main form schema using Zod
const formSchema = z.object({
  title: z.object(
    i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: localizedStringSchema }), {})
  ),
  slug: z.object(
    i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: localizedStringSchema }), {})
  ),
  description: z.object(
    i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: localizedStringSchema }), {})
  ),
  price: z.preprocess(
    (a) => parseFloat(z.string().parse(a)),
    z.number().positive('Price must be a positive number')
  ),
  duration: z.string().min(1, 'Duration is required'),
  featuredImage: z.string().url('Must be a valid URL'),
});

type TourFormProps = {
  tour?: Tour | null;
  onFormSubmit: () => void;
};

export default function TourForm({ tour, onFormSubmit }: TourFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: tour ? {
        ...tour,
        price: tour.price.toString()
    } : {
      title: { en: '', it: '', es: '', fr: '' },
      slug: { en: '', it: '', es: '', fr: '' },
      description: { en: '', it: '', es: '', fr: '' },
      price: 0,
      duration: '',
      featuredImage: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
    // Here you would typically call a server action or API to save the data
    onFormSubmit();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-2 gap-8">
            {i18n.locales.map((lang) => (
                <div key={lang} className="space-y-4">
                    <h3 className="text-lg font-medium">{lang.toUpperCase()}</h3>
                    <FormField
                        control={form.control}
                        name={`title.${lang}`}
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Title ({lang})</FormLabel>
                            <FormControl>
                                <Input placeholder={`Tour title in ${lang}`} {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    {/* Add other localized fields here */}
                </div>
            ))}
        </div>
        
        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g., 499.99" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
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
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit">Submit</Button>
      </form>
    </Form>
  );
}
