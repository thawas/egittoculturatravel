
'use client';

import { useTransition } from 'react';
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
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Slider } from '@/lib/definitions';
import { i18n } from '@/i18n-config';
import { saveSlider } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const localizedStringSchema = z.string().min(1, 'This field is required');
const optionalLocalizedStringSchema = z.string().optional();

const formSchema = z.object({
  title: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: localizedStringSchema }), {})),
  subtitle: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: optionalLocalizedStringSchema }), {})),
  callToAction: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: optionalLocalizedStringSchema }), {})),
  imageUrl: z.string().url('Must be a valid URL'),
  link: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

type SliderFormValues = z.infer<typeof formSchema>;

type SliderFormProps = {
  slider?: Slider | null;
  onFormSubmit: () => void;
};

export default function SliderForm({ slider, onFormSubmit }: SliderFormProps) {
  const [isPending, startTransition] = useTransition();
  const emptyLocalized = i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

  const defaultValues: SliderFormValues = slider ? {
    title: slider.title || emptyLocalized,
    subtitle: slider.subtitle || emptyLocalized,
    callToAction: slider.callToAction || emptyLocalized,
    imageUrl: slider.imageUrl,
    link: slider.link || '',
  } : {
    title: emptyLocalized,
    subtitle: emptyLocalized,
    callToAction: emptyLocalized,
    imageUrl: '',
    link: '',
  };

  const form = useForm<SliderFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const processSubmit = (values: SliderFormValues) => {
    startTransition(async () => {
        const formData = new FormData();
        Object.entries(values.title).forEach(([lang, value]) => formData.append(`title.${lang}`, value));
        Object.entries(values.subtitle).forEach(([lang, value]) => formData.append(`subtitle.${lang}`, value || ''));
        Object.entries(values.callToAction).forEach(([lang, value]) => formData.append(`callToAction.${lang}`, value || ''));
        formData.append('imageUrl', values.imageUrl);
        formData.append('link', values.link || '');
        
        try {
            await saveSlider(formData, slider?.id);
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
                name={`title.${lang}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title ({lang.toUpperCase()})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Slide title in ${lang}`} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`subtitle.${lang}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subtitle ({lang.toUpperCase()})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Slide subtitle in ${lang}`} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name={`callToAction.${lang}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Call to Action Button Text ({lang.toUpperCase()})</FormLabel>
                    <FormControl>
                      <Input placeholder={`e.g. Explore Now`} {...field} />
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
                <Input type="url" placeholder='https://example.com/image.jpg' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='link'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Link URL (for Call to Action button)</FormLabel>
              <FormControl>
                <Input type="url" placeholder='https://example.com/page' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Slide'}</Button>
      </form>
    </Form>
  );
}
