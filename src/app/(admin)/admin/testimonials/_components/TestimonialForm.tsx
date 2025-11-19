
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
import { Textarea } from '@/components/ui/textarea';
import { Testimonial } from '@/lib/definitions';
import { i18n } from '@/i18n-config';
import { saveTestimonial } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const localizedStringSchema = z.string().min(1, 'This field is required');

const formSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  location: z.string().min(1, 'Location is required'),
  avatarUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  comment: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: localizedStringSchema }), {})),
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
    name: testimonial.name,
    location: testimonial.location,
    avatarUrl: testimonial.avatarUrl || '',
    comment: testimonial.comment || emptyLocalized,
  } : {
    name: '',
    location: '',
    avatarUrl: '',
    comment: emptyLocalized,
  };

  const form = useForm<TestimonialFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const processSubmit = (values: TestimonialFormValues) => {
    startTransition(async () => {
        const formData = new FormData();
        formData.append('name', values.name);
        formData.append('location', values.location);
        formData.append('avatarUrl', values.avatarUrl || '');
        Object.entries(values.comment).forEach(([lang, value]) => formData.append(`comment.${lang}`, value));
        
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
        <FormField
          control={form.control}
          name='name'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='location'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input placeholder="New York, USA" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='avatarUrl'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Avatar URL</FormLabel>
              <FormControl>
                <Input type="url" placeholder="https://example.com/avatar.jpg" {...field} />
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
            <TabsContent key={lang} value={lang}>
              <FormField
                control={form.control}
                name={`comment.${lang}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Comment ({lang.toUpperCase()})</FormLabel>
                    <FormControl>
                      <Textarea placeholder={`Testimonial content in ${lang}`} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
          ))}
        </Tabs>
        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Testimonial'}</Button>
      </form>
    </Form>
  );
}
