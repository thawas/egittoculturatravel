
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
import { Localization } from '@/lib/definitions';
import { i18n } from '@/i18n-config';
import { saveLocalization } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';

const formSchema = z.object({
  key: z.string().min(1, 'Key is required. Use dot notation e.g., "home.title"'),
  translations: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().min(1, `Translation for ${lang.toUpperCase()} is required`) }), {})),
});

type LocalizationFormValues = z.infer<typeof formSchema>;

type LocalizationFormProps = {
  localization?: Localization | null;
  onFormSubmit: () => void;
};

export default function LocalizationForm({ localization, onFormSubmit }: LocalizationFormProps) {
  const [isPending, startTransition] = useTransition();
  const emptyLocalized = i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

  const defaultValues: LocalizationFormValues = localization ? {
    key: localization.key,
    translations: localization.translations || emptyLocalized,
  } : {
    key: '',
    translations: emptyLocalized,
  };

  const form = useForm<LocalizationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const processSubmit = (values: LocalizationFormValues) => {
    startTransition(async () => {
        const formData = new FormData();
        formData.append('key', values.key);
        Object.entries(values.translations).forEach(([lang, value]) => formData.append(`translations.${lang}`, value));
        
        try {
            await saveLocalization(formData, localization?.id);
            toast({
                title: "Success",
                description: `Localization key has been ${localization ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save localization key.`,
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
                <Input placeholder="navigation.home" {...field} disabled={!!localization} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {i18n.locales.map(lang => (
            <FormField
            key={lang}
            control={form.control}
            name={`translations.${lang}`}
            render={({ field }) => (
                <FormItem>
                <FormLabel>Translation ({lang.toUpperCase()})</FormLabel>
                <FormControl>
                    <Input placeholder={`Text in ${lang}`} {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        ))}
        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Localization'}</Button>
      </form>
    </Form>
  );
}
