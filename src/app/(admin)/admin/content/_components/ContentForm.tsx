
'use client';

import React, { useTransition } from 'react';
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
import { LocalizationString, Language } from '@/lib/definitions';
import { saveContentClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

const createLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const getFormSchema = (locales: string[]) => z.object({
  key: z.string().min(1, 'Key is required.'),
  value: createLocalizedStringSchema(locales),
});

type ContentFormProps = {
  contentItem?: LocalizationString | null;
  languages: Language[];
  onFormSubmit: () => void;
};

export default function ContentForm({ contentItem, languages, onFormSubmit }: ContentFormProps) {
  const [isPending, startTransition] = useTransition();
  const locales = languages.map(l => l.code);
  const formSchema = getFormSchema(locales);
  type ContentFormValues = z.infer<typeof formSchema>;

  const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

  const form = useForm<ContentFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: contentItem ? {
      key: contentItem.key,
      value: contentItem.value || emptyLocalized,
    } : {
      key: '',
      value: emptyLocalized,
    },
  });

  const processSubmit = (values: ContentFormValues) => {
    startTransition(async () => {
        try {
            await saveContentClient(values, contentItem?.id);
            toast({
                title: "Success",
                description: `Content string has been ${contentItem ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save content string.`,
            });
        }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name='key'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Key</FormLabel>
              <FormControl>
                <Input placeholder='e.g., about-us-page' {...field} disabled={!!contentItem}/>
              </FormControl>
              <FormDescription>A unique identifier for this content string. Cannot be changed after creation.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Tabs defaultValue={languages[0]?.code || 'en'} className="w-full">
          <TabsList>
            {languages.map(lang => (
                <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
            ))}
          </TabsList>
          {languages.map(lang => (
            <TabsContent key={lang.code} value={lang.code} className="space-y-4 pt-4">
               <FormField
                control={form.control}
                name={`value.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Value ({lang.name})</FormLabel>
                    <FormControl>
                      <Textarea placeholder={`Translated text in ${lang.name}`} {...field} value={field.value || ''} rows={15} />
                    </FormControl>
                     <FormDescription>
                        For complex pages like 'About Us', use key-value pairs separated by '---'. Example: `hero.title: Our Story --- hero.subtitle: Egitto Cultura Travel --- hero.imageUrl: http://...`
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
          ))}
        </Tabs>
        
        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Content'}</Button>
      </form>
    </Form>
  );
}
