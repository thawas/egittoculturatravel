
'use client';

import { useTransition, useMemo, useEffect } from 'react';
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
import { saveTestimonialClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';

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
  languages: Language[];
  onFormSubmit: () => void;
};

const getInitialValues = (testimonial: Testimonial | null | undefined, locales: string[]) => {
    const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});
    return {
        authorName: testimonial?.authorName || emptyLocalized,
        quote: testimonial?.quote || emptyLocalized,
        isVisible: testimonial?.isVisible || false,
    };
};

export default function TestimonialForm({ testimonial, languages, onFormSubmit }: TestimonialFormProps) {
  const [isPending, startTransition] = useTransition();

  const locales = useMemo(() => languages.map(l => l.code), [languages]);
  const formSchema = getFormSchema(locales);
  type TestimonialFormValues = z.infer<typeof formSchema>;
  
  const form = useForm<TestimonialFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getInitialValues(testimonial, locales),
  });

  useEffect(() => {
    form.reset(getInitialValues(testimonial, locales));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testimonial]);


  const processSubmit = (values: TestimonialFormValues) => {
    startTransition(async () => {
        try {
            const savedId = await saveTestimonialClient(values, testimonial?.id);
            toast({
                title: "Success",
                description: `Testimonial has been ${testimonial ? 'updated' : 'created'}. ID: ${savedId}`,
            });
            onFormSubmit();
        } catch (error) {
            console.error("DEBUG: Failed to save testimonial", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save testimonial: ${(error as Error).message}`,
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
                name={`authorName.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Author Name ({lang.name})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Author's name in ${lang.name}`} {...field} value={field.value || ''} />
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
                      <Textarea placeholder={`Testimonial content in ${lang.name}`} {...field} rows={5} value={field.value || ''} />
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
