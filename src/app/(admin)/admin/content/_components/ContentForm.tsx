
'use client';

import { useTransition, useEffect, useMemo } from 'react';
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
  FormDescription
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Content, Language } from '@/lib/definitions';
import { saveContentAction } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { i18n } from '@/i18n-config';


const createLocalizedStringSchema = (locales: string[], isRequired: boolean) => {
    const schema = locales.reduce((acc, lang) => {
        const fieldSchema = z.string().optional().or(z.literal(''));
        if (isRequired && lang === i18n.defaultLocale) {
            return { ...acc, [lang]: z.string().min(1, `This field in ${lang.toUpperCase()} is required`) };
        }
        return { ...acc, [lang]: fieldSchema };
    }, {});
    return z.object(schema);
};

const getFormSchema = (locales: string[]) => z.object({
  slug: z.string().min(1, 'Slug is required'),
  title: createLocalizedStringSchema(locales, true),
  body: createLocalizedStringSchema(locales, true),
});

type ContentFormProps = {
  content?: Content | null;
  languages: Language[];
  onFormSubmit: () => void;
};

const getInitialValues = (content: Content | null | undefined, languages: Language[]): z.infer<typeof getFormSchema> => {
    const locales = languages.map(l => l.code);
    const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

    const getSafeLocalized = (source: any) => {
        if (!source || typeof source !== 'object') {
             const newSource = { ...emptyLocalized };
             if (typeof source === 'string') {
                newSource[i18n.defaultLocale] = source;
             }
             return newSource;
        }
        const result = { ...emptyLocalized };
        for (const lang of locales) {
            if(source[lang]) {
                result[lang] = source[lang];
            }
        }
        return result;
    };
    
    return {
        slug: content?.slug || '',
        title: getSafeLocalized(content?.title),
        body: getSafeLocalized(content?.body),
    };
}


export default function ContentForm({ content, languages, onFormSubmit }: ContentFormProps) {
  const [isPending, startTransition] = useTransition();

  const locales = useMemo(() => languages.map(l => l.code), [languages]);
  const formSchema = useMemo(() => getFormSchema(locales), [locales]);
  
  const defaultValues = useMemo(() => getInitialValues(content, languages), [content, languages]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);


  const processSubmit = (values: z.infer<typeof formSchema>) => {
    startTransition(async () => {
      try {
        await saveContentAction(values, content?.id);
        toast({
          title: "Success",
          description: `Content page has been ${content ? 'updated' : 'created'}.`,
        });
        onFormSubmit();
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to save content.",
        });
      }
    });
  };

  const requiredMarker = <span className="text-destructive">*</span>;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="slug"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Slug {requiredMarker}</FormLabel>
              <FormControl>
                <Input placeholder="about-us" {...field} disabled={!!content} />
              </FormControl>
              <FormDescription>The unique identifier for the URL (e.g., /about-us). Cannot be changed after creation.</FormDescription>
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
                    <FormLabel>Title ({lang.name}) {lang.code === i18n.defaultLocale && requiredMarker}</FormLabel>
                    <FormControl>
                      <Input placeholder={`Content title in ${lang.name}`} {...field} value={field.value || ''} />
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
                    <FormLabel>Body ({lang.name}) {lang.code === i18n.defaultLocale && requiredMarker}</FormLabel>
                    <FormControl>
                      <Textarea placeholder={`Content body in ${lang.name}`} {...field} rows={15} value={field.value || ''} />
                    </FormControl>
                     <FormDescription>Markdown is supported for rich text formatting.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
          ))}
        </Tabs>

        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving...' : 'Save Content'}
        </Button>
      </form>
    </Form>
  );
}
