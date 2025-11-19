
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
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/lib/definitions';
import { i18n } from '@/i18n-config';
import { saveSlider } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const localizedStringSchema = z.string().min(1, 'This field is required');
const optionalLocalizedStringSchema = z.string().optional();

const formSchema = z.object({
  title: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: optionalLocalizedStringSchema }), {})),
  description: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: optionalLocalizedStringSchema }), {})),
  buttonText: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: optionalLocalizedStringSchema }), {})),
  imageUrl: z.string().url('Must be a valid URL'),
  buttonUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  order: z.preprocess(
    (a) => a === '' ? undefined : parseInt(z.string().parse(a), 10),
    z.number().min(0, 'Order must be a non-negative number').optional()
  ),
  overlayColor: z.string().optional(),
  overlayOpacity: z.preprocess(
    (a) => a === '' ? undefined : parseInt(z.string().parse(a), 10),
    z.number().min(0).max(100, 'Opacity must be between 0 and 100').optional()
  ),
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
    description: slider.description || emptyLocalized,
    buttonText: slider.buttonText || emptyLocalized,
    imageUrl: slider.imageUrl,
    buttonUrl: slider.buttonUrl || '',
    order: slider.order || 0,
    overlayColor: slider.overlayColor || '#000000',
    overlayOpacity: slider.overlayOpacity || 50,
  } : {
    title: emptyLocalized,
    description: emptyLocalized,
    buttonText: emptyLocalized,
    imageUrl: '',
    buttonUrl: '',
    order: 0,
    overlayColor: '#000000',
    overlayOpacity: 50,
  };

  const form = useForm<SliderFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const processSubmit = (values: SliderFormValues) => {
    startTransition(async () => {
        try {
            await saveSlider(values, slider?.id);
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
                name={`description.${lang}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description ({lang.toUpperCase()})</FormLabel>
                    <FormControl>
                      <Textarea placeholder={`Slide description in ${lang}`} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name={`buttonText.${lang}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Button Text ({lang.toUpperCase()})</FormLabel>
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
          name='buttonUrl'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Button URL</FormLabel>
              <FormControl>
                <Input type="url" placeholder='https://example.com/page' {...field} />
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
                <Input type="number" placeholder='0' {...field} />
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
                            <Input type="color" {...field} className="w-12 h-10 p-1" value={field.value || ''}/>
                            <Input type="text" {...field} placeholder="#000000" value={field.value || ''} />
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
                <Input type="number" min="0" max="100" placeholder='50' {...field} />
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
