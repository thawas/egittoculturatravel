
'use client';

import { useTransition } from 'react';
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
import { Testimonial } from '@/lib/definitions';
import { i18n } from '@/i18n-config';
import { saveTestimonial } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';

const localizedStringSchema = z.string().min(1, 'This field is required');

const formSchema = z.object({
  authorName: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: localizedStringSchema }), {})),
  quote: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: localizedStringSchema }), {})),
  isVisible: z.boolean(),
});

type TestimonialFormValues = z.infer<typeof formSchema>;

type TestimonialFormProps = {
  testimonial?: Testimonial | null;
  onFormSubmit: () => void;
};

export default function TestimonialForm({ testimonial, onFormSubmit }: TestimonialFormProps) {
  const [isPending, startTransition] = useTransition();
  const emptyLocalized = i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

  const defaultValues: TestimonialFormValues = testimonial ? {
    authorName: testimonial.authorName || emptyLocalized,
    quote: testimonial.quote || emptyLocalized,
    isVisible: testimonial.isVisible || false,
  } : {
    authorName: emptyLocalized,
    quote: emptyLocalized,
    isVisible: true,
  };

  const form = useForm<TestimonialFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const processSubmit = (values: TestimonialFormValues) => {
    startTransition(async () => {
        const formData = new FormData();
        Object.entries(values.authorName).forEach(([lang, value]) => formData.append(`authorName.${lang}`, value));
        Object.entries(values.quote).forEach(([lang, value]) => formData.append(`quote.${lang}`, value));
        formData.append('isVisible', values.isVisible.toString());
        
        try {
            await saveTestimonial(formData, testimonial?.id);
            toast({
                title: "Success",
                description: `Testimonial has been ${testimonial ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save testimonial.`,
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
                name={`authorName.${lang}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Author Name ({lang.toUpperCase()})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Author's name in ${lang}`} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`quote.${lang}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quote ({lang.toUpperCase()})</FormLabel>
                    <FormControl>
                      <Textarea placeholder={`Testimonial content in ${lang}`} {...field} rows={5} />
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
          name="isVisible"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">
                  Visible
                </FormLabel>
                <FormDescription>
                  Make this testimonial visible on the public website.
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Testimonial'}</Button>
      </form>
    </Form>
  );
}
