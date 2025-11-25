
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
import { Content, Language } from '@/lib/definitions';
import { saveContentAction } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

const createLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const getFormSchema = (locales: string[]) => z.object({
  slug: z.string().min(1, 'Key is required.'),
  title: createLocalizedStringSchema(locales),
  body: createLocalizedStringSchema(locales),
});

type ContentFormProps = {
  contentItem?: Content | null;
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
      slug: contentItem.slug,
      title: contentItem.title || emptyLocalized,
      body: contentItem.body || emptyLocalized,
    } : {
      slug: '',
      title: emptyLocalized,
      body: emptyLocalized,
    },
  });

  const processSubmit = (values: ContentFormValues) => {
    startTransition(async () => {
        try {
            await saveContentAction(values, contentItem?.id);
            toast({
                title: "Success",
                description: `Content has been ${contentItem ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save content.`,
            });
        }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name='slug'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Slug</FormLabel>
              <FormControl>
                <Input placeholder='e.g., about-us' {...field} disabled={!!contentItem}/>
              </FormControl>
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
                name={`title.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title ({lang.name})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Title in ${lang.name}`} {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name={`body.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Body ({lang.name})</FormLabel>
                    <FormControl>
                      <Textarea placeholder={`Body content in ${lang.name}`} {...field} value={field.value || ''} rows={10} />
                    </FormControl>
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
