
'use client';

import { useTransition, useState, useEffect } from 'react';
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
import { LocalizationString, Language } from '@/lib/definitions';
import { saveLocalization } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getLocalizationConfig } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

const createLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const getFormSchema = (locales: string[]) => z.object({
  key: z.string().min(1, 'Key is required. Use dot notation (e.g., page.title)'),
  translations: createLocalizedStringSchema(locales),
});

type LocalizationFormProps = {
  localizationString?: LocalizationString | null;
  onFormSubmit: () => void;
};

export default function LocalizationForm({ localizationString, onFormSubmit }: LocalizationFormProps) {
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
  type LocalizationFormValues = z.infer<typeof formSchema>;

  const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

  const defaultValues: LocalizationFormValues = localizationString ? {
    key: localizationString.key,
    translations: localizationString.translations || emptyLocalized,
  } : {
    key: '',
    translations: emptyLocalized,
  };

  const form = useForm<LocalizationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  useEffect(() => {
    if (!loading) {
      form.reset(defaultValues);
    }
  }, [loading, localizationString, form, defaultValues]);

  const processSubmit = (values: LocalizationFormValues) => {
    startTransition(async () => {
        const formData = new FormData();
        formData.append('key', values.key);
        Object.entries(values.translations).forEach(([lang, value]) => {
            if (value) {
                formData.append(`translations.${lang}`, value);
            }
        });
        
        try {
            await saveLocalization(formData, localizationString?.id);
            toast({
                title: "Success",
                description: `String has been ${localizationString ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save string.`,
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
        <FormField
          control={form.control}
          name='key'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Key</FormLabel>
              <FormControl>
                <Input placeholder='e.g., navigation.home' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
                name={`translations.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Translation ({lang.name})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Text in ${lang.name}`} {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
          ))}
        </Tabs>

        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save String'}</Button>
      </form>
    </Form>
  );
}
