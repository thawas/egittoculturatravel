
'use client';

import { useTransition, useState, useEffect } from 'react';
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
import { Testimonial, Language } from '@/lib/definitions';
import { saveTestimonial } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { getLocalizationConfig } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

const createLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().min(1, 'This field is required') }), {})
);

const getFormSchema = (locales: string[]) => z.object({
  authorName: createLocalizedStringSchema(locales),
  quote: createLocalizedStringSchema(locales),
  isVisible: z.boolean(),
});

type TestimonialFormProps = {
  testimonial?: Testimonial | null;
  onFormSubmit: () => void;
};

export default function TestimonialForm({ testimonial, onFormSubmit }: TestimonialFormProps) {
  const [isPending, startTransition] = useTransition();
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLocales() {
        setLoading(true);
        const config = await getLocalizationConfig();
        setLanguages(config?.languages || []);
        setLoading(false);
    }
    fetchLocales();
  }, []);

  const locales = languages.map(l => l.code);
  const formSchema = getFormSchema(locales);
  type TestimonialFormValues = z.infer<typeof formSchema>;
  
  const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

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
  
  useEffect(() => {
    if (!loading) {
      form.reset(defaultValues);
    }
  }, [loading, testimonial, form, defaultValues]);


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
  
  if (loading) {
    return <Skeleton className="h-96 w-full" />
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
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
                name={`authorName.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Author Name ({lang.name})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Author's name in ${lang.name}`} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`quote.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quote ({lang.name})</FormLabel>
                    <FormControl>
                      <Textarea placeholder={`Testimonial content in ${lang.name}`} {...field} rows={5} />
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
