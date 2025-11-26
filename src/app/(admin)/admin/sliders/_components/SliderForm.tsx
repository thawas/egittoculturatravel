'use client';

import { useTransition, useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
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
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Slider, Language } from '@/lib/definitions';
import { saveSliderClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const getFormSchema = (locales: string[]) => z.object({
  title: createOptionalLocalizedStringSchema(locales),
  description: createOptionalLocalizedStringSchema(locales),
  buttonText: createOptionalLocalizedStringSchema(locales),
  imageUrl: z.string().url('Must be a valid URL'),
  buttonUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  order: z.preprocess(
    (a) => a === '' || a === null || a === undefined ? undefined : parseInt(z.string().parse(a), 10),
    z.number().min(0, 'Order must be a non-negative number').optional()
  ),
  overlayColor: z.string().optional(),
  overlayOpacity: z.preprocess(
    (a) => a === '' || a === null || a === undefined ? undefined : Number(a),
    z.number().min(0).max(100, 'Opacity must be between 0 and 100').optional()
  ),
});

type SliderFormProps = {
  slider?: Slider | null;
  languages: Language[];
  onFormSubmit: () => void;
};

export default function SliderForm({ slider, languages, onFormSubmit }: SliderFormProps) {
  const [isPending, startTransition] = useTransition();
  
  const locales = languages.map(l => l.code);
  const formSchema = getFormSchema(locales);
  type SliderFormValues = z.infer<typeof formSchema>;

  const emptyLocalized = useMemo(() => locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {}), [locales]);

  const form = useForm<SliderFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: slider ? {
      title: slider.title || emptyLocalized,
      description: slider.description || emptyLocalized,
      buttonText: slider.buttonText || emptyLocalized,
      imageUrl: slider.imageUrl,
      buttonUrl: slider.buttonUrl || '',
      order: slider.order || 0,
      overlayColor: slider.overlayColor || '#000000',
      overlayOpacity: slider.overlayOpacity ?? 30,
    } : {
      title: emptyLocalized,
      description: emptyLocalized,
      buttonText: emptyLocalized,
      imageUrl: '',
      buttonUrl: '',
      order: 0,
      overlayColor: '#000000',
      overlayOpacity: 30,
    },
  });

  useEffect(() => {
    const defaultValues: SliderFormValues = slider ? {
      title: slider.title || emptyLocalized,
      description: slider.description || emptyLocalized,
      buttonText: slider.buttonText || emptyLocalized,
      imageUrl: slider.imageUrl,
      buttonUrl: slider.buttonUrl || '',
      order: slider.order || 0,
      overlayColor: slider.overlayColor || '#000000',
      overlayOpacity: slider.overlayOpacity ?? 30,
    } : {
      title: emptyLocalized,
      description: emptyLocalized,
      buttonText: emptyLocalized,
      imageUrl: '',
      buttonUrl: '',
      order: 0,
      overlayColor: '#000000',
      overlayOpacity: 30,
    };
    form.reset(defaultValues);
  }, [slider, emptyLocalized]);


  const processSubmit = (values: SliderFormValues) => {
    startTransition(async () => {
        try {
            await saveSliderClient(values, slider?.id);
            toast({
                title: "Success",
                description: `Slide has been ${slider ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save slide.`,
            });
        }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
        <Tabs defaultValue={languages.length > 0 ? languages[0].code : 'en'} className="w-full">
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
                    <FormLabel>Title ({lang.name})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Slide title in ${lang.name}`} {...field} value={field.value || ''} />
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
                      <Textarea placeholder={`Slide description in ${lang.name}`} {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name={`buttonText.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Button Text ({lang.name})</FormLabel>
                    <FormControl>
                      <Input placeholder={`e.g. Explore Now`} {...field} value={field.value || ''} />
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
          name='imageUrl'
          render={({ field }) => (
            <FormItem>
                <FormLabel>Image URL</FormLabel>
                <FormControl>
                    <Input placeholder="https://example.com/image.jpg" {...field} />
                </FormControl>
                <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='buttonUrl'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Button URL</FormLabel>
              <FormControl>
                <Input type="url" placeholder='https://example.com/page' {...field} value={field.value || ''} />
              </FormControl>
              <FormDescription>The destination link for the button.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='order'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Order</FormLabel>
              <FormControl>
                <Input type="number" placeholder='0' {...field} value={field.value ?? ''} />
              </FormControl>
              <FormDescription>The display order of the slide (lower numbers appear first).</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
            control={form.control}
            name='overlayColor'
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Overlay Color</FormLabel>
                    <FormControl>
                        <div className="flex items-center gap-2">
                            <Input type="color" {...field} className="w-12 h-10 p-1" value={field.value || '#000000'}/>
                            <Input type="text" {...field} placeholder="#000000" value={field.value || '#000000'} />
                        </div>
                    </FormControl>
                    <FormDescription>The color of the overlay on top of the image.</FormDescription>
                    <FormMessage />
                </FormItem>
            )}
        />
        <FormField
          control={form.control}
          name='overlayOpacity'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Overlay Opacity (%)</FormLabel>
              <FormControl>
                <Input type="number" min="0" max="100" placeholder='30' {...field} value={field.value ?? ''} />
              </FormControl>
              <FormDescription>A value from 0 (transparent) to 100 (opaque).</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Slide'}</Button>
      </form>
    </Form>
  );
}
