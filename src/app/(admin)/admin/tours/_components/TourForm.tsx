'use client';

import { useEffect, useState, useRef, useMemo, useTransition } from 'react';
import { useForm, useFieldArray, FieldErrors } from 'react-hook-form';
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
import { Tour, Category, ItineraryItem, Language, LocalizedString, Currency } from '@/lib/definitions';
import { saveTourClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Trash2, Languages, Sparkles, Wand, Loader2 } from 'lucide-react';
import Image from 'next/image';
import React from 'react';
import { i18n, Locale } from '@/i18n-config';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import SingleImageSelector from './SingleImageSelector';
import ImageGalleryInput from './ImageGalleryInput';
import MarkdownEditor from './MarkdownEditor';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useFirebase } from '@/firebase';


const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const createRequiredLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
).refine(data => Object.values(data).some(v => v && v.length > 0), {
  message: 'At least one language must have a value',
  path: [locales[0] || 'en'], // Show error on the first tab
});

const getItineraryItemSchema = (locales: string[]) => z.object({
    day: z.number().min(1),
    title: createRequiredLocalizedStringSchema(locales),
    description: createOptionalLocalizedStringSchema(locales),
});


const getFormSchema = (locales: string[]) => z.object({
    title: createRequiredLocalizedStringSchema(locales),
    slug: createRequiredLocalizedStringSchema(locales),
    description: createOptionalLocalizedStringSchema(locales),
    price: z.preprocess(
        (val) => (val === '' || val === null || val === undefined) ? undefined : Number(val),
        z.number({ invalid_type_error: 'Price must be a number' }).positive('Price must be a positive number').optional()
    ),
    priceCurrency: z.string().optional(),
    duration_days: z.preprocess(
      (val) => (val === '' || val === null || val === undefined) ? undefined : Number(val),
      z.number({ invalid_type_error: "Days must be a number." }).min(0, 'Days must be a non-negative number').optional()
    ),
    duration_nights: z.preprocess(
      (val) => (val === '' || val === null || val === undefined) ? undefined : Number(val),
      z.number({ invalid_type_error: "Nights must be a number." }).min(0, 'Nights must be a non-negative number').optional()
    ),
    imageUrl: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
    gallery: z.array(z.string()).optional(),
    itinerary: z.array(getItineraryItemSchema(locales)).optional(),
    categoryIds: z.array(z.string()).optional(),
    isPublished: z.boolean().default(true),
    metaTitle: createOptionalLocalizedStringSchema(locales).optional(),
    metaDescription: createOptionalLocalizedStringSchema(locales).optional(),
    keywords: createOptionalLocalizedStringSchema(locales).optional(),
    included: z.string().optional(),
    notIncluded: z.string().optional(),
});


type TourFormProps = {
  tour?: Tour | null;
  allCategories: Category[];
  allCurrencies: Currency[];
  languages: Language[];
  onFormSubmit: (stay?: boolean) => void;
  onCancel: () => void;
};

function slugify(text: string): string {
  if (!text) return '';

  const isArabic = /[\u0600-\u06FF]/.test(text);

  if (isArabic) {
    return text
      .toString()
      .trim()
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/[^\u0621-\u064A0-9\-]/g, '') // Keep Arabic letters, numbers, and hyphens
      .replace(/\-\-+/g, '-') // Replace multiple hyphens with a single one
      .replace(/^-+/, '') // Trim hyphens from the start
      .replace(/-+$/, '') // Trim hyphens from the end
      .substring(0, 75);
  } else {
    // Latin character slugification
    const a = 'àáâäæãåāăąçćčđďèéêëēėęěğǵḧîïíīįìłḿñńǹňôöòóœøōõőṕŕřßśšşșťțûüùúūǘůűųẃẍÿýžźż·/_,:;'
    const b = 'aaaaaaaaaacccddeeeeeeeegghiiiiiilmnnnnoooooooooprrsssssttuuuuuuuuuwxyyzzz------'
    const p = new RegExp(a.split('').join('|'), 'g')

    return text.toString().toLowerCase()
        .replace(/\s+/g, '-') // Replace spaces with -
        .replace(p, c => b.charAt(a.indexOf(c))) // Replace special characters
        .replace(/&/g, '-and-') // Replace & with 'and'
        .replace(/[^\w\-]+/g, '') // Remove all non-word chars
        .replace(/\-\-+/g, '-') // Replace multiple - with single -
        .replace(/^-+/, '') // Trim - from start of text
        .replace(/-+$/, '') // Trim - from end of text
        .substring(0, 75);
  }
}


const getInitialValues = (tour: Tour | null | undefined, locales: string[], currencies: Currency[]): z.infer<ReturnType<typeof getFormSchema>> => {
  const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});
  let itineraryData: ItineraryItem[] = [];
  if (tour?.itinerary) {
      try {
          const parsed = typeof tour.itinerary === 'string' ? JSON.parse(tour.itinerary) : tour.itinerary;
           if (Array.isArray(parsed)) {
              itineraryData = parsed.map(item => ({
                  ...item,
                  title: item.title || emptyLocalized,
                  description: item.description || emptyLocalized,
              }));
          }
      } catch (e) {
          console.error("Could not parse itinerary for form defaults:", e);
      }
  }
  
  return {
      title: tour?.title || emptyLocalized,
      slug: tour?.slug || emptyLocalized,
      description: tour?.description || emptyLocalized,
      price: tour?.price,
      priceCurrency: tour?.priceCurrency || currencies[0]?.code,
      duration_days: tour?.duration_days,
      duration_nights: tour?.duration_nights,
      imageUrl: tour?.imageUrl || '',
      gallery: tour?.gallery || [],
      itinerary: itineraryData,
      categoryIds: tour?.categoryIds || [],
      isPublished: tour?.isPublished ?? true,
      metaTitle: tour?.metaTitle || emptyLocalized,
      metaDescription: tour?.metaDescription || emptyLocalized,
      keywords: tour?.keywords || emptyLocalized,
      included: Array.isArray(tour?.included) ? tour.included.join('\n') : (tour?.included || ''),
      notIncluded: Array.isArray(tour?.notIncluded) ? tour.notIncluded.join('\n') : (tour?.notIncluded || ''),
  };
}


export default function TourForm({ tour, onFormSubmit, onCancel, allCategories, allCurrencies, languages }: TourFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState<{ [key: string]: boolean }>(
    languages.reduce((acc, lang) => ({ ...acc, [lang.code]: !!tour?.slug?.[lang.code] }), {})
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const { user } = useFirebase();

  const locales = useMemo(() => languages.map(l => l.code), [languages]);
  const formSchema = getFormSchema(locales);
  type TourFormValues = z.infer<typeof formSchema>;
  
   const { parentCategories, childCategoriesByParentId } = useMemo(() => {
    const parents: Category[] = [];
    const childrenByParent: Record<string, Category[]> = {};

    allCategories.forEach(cat => {
      if (cat.parentId) {
        if (!childrenByParent[cat.parentId]) {
          childrenByParent[cat.parentId] = [];
        }
        childrenByParent[cat.parentId].push(cat);
      }
    });

    allCategories.forEach(cat => {
        if (!cat.parentId) {
            parents.push(cat);
        }
    });
    
    parents.sort((a,b) => (a.name?.['en'] || a.slug['en']).localeCompare(b.name?.['en'] || b.slug['en']));
    
    for (const parentId in childrenByParent) {
        childrenByParent[parentId].sort((a,b) => (a.name?.['en'] || a.slug['en']).localeCompare(b.name?.['en'] || b.slug['en']));
    }

    return { parentCategories: parents, childCategoriesByParentId: childrenByParent };
  }, [allCategories]);


  const form = useForm<TourFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getInitialValues(tour, locales, allCurrencies),
  });
  
  useEffect(() => {
    form.reset(getInitialValues(tour, locales, allCurrencies));
    setIsSlugManuallyEdited(languages.reduce((acc, lang) => ({ ...acc, [lang.code]: !!tour?.slug?.[lang.code] }), {}));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour]);


  const { fields: itineraryFields, append: appendItinerary, remove: removeItinerary, replace: replaceItinerary } = useFieldArray({
    control: form.control,
    name: "itinerary",
  });
  
  const watchedTitles = form.watch('title');

  useEffect(() => {
      languages.forEach(lang => {
          const title = watchedTitles?.[lang.code];
          if (title && !isSlugManuallyEdited[lang.code]) {
              form.setValue(`slug.${lang.code}`, slugify(title), { shouldValidate: true });
          }
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedTitles]);


  const processSubmit = async (values: TourFormValues) => {
    setIsSaving(true);
    try {
      await saveTourClient(values, tour?.id);
      toast({
          title: "Success!",
          description: `Tour has been successfully ${tour ? 'updated' : 'created'}.`,
      });
       return true; 
    } catch (error) {
        console.error("Save failed in processSubmit:", error);
        toast({
            variant: "destructive",
            title: "Save Failed",
            description: (
                <div>
                    <p>Could not save the tour:</p>
                    <p className="font-mono text-xs mt-2 p-2 bg-muted rounded">{(error as Error).message}</p>
                </div>
            )
        });
        return false;
    } finally {
        setIsSaving(false);
    }
  }

  const handleSave = async (stayOnPage: boolean) => {
    let isValid;
    try {
        isValid = await form.trigger();
    } catch(e) {
        console.error('Zod validation failed on trigger', e);
        toast({
            variant: "destructive",
            title: "Validation Error",
            description: "A critical validation error occurred. Check console for details."
        });
        return;
    }

    if (isValid) {
        const success = await processSubmit(form.getValues());
        if (success) {
            onFormSubmit(stayOnPage);
        }
    } else {
        const errors = form.formState.errors;
        console.error('Validation Errors:', JSON.stringify(errors, null, 2));
        toast({
            variant: "destructive",
            title: "Validation Error",
            description: "Please fix the errors before saving. Check console for details."
        });
    }
  };
  
  const callAI = async (action: string, payload: any) => {
    if (!user) {
        toast({ variant: 'destructive', title: "Authentication Error", description: "You must be logged in to perform this action." });
        return null;
    }
    try {
        const response = await fetch('/api/ai-content', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'X-User-ID': user.uid,
                'X-User-Email': user.email || '',
             },
            body: JSON.stringify({ action, ...payload }),
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`AI service failed with status ${response.status}: ${errorText}`);
        }
        
        try {
            return await response.json();
        } catch(e) {
            throw new Error(`AI service returned an invalid response. Please try again.`);
        }
    } catch (e) {
        toast({ variant: 'destructive', title: "AI Error", description: (e as Error).message });
        return null;
    }
  };
  
  const handleTranslate = async (fieldName: 'title' | 'description' | 'metaTitle' | 'metaDescription' | 'keywords' | `itinerary.${number}.${'title'|'description'}`, sourceLang: string, dayIndex?: number) => {
      startTransition(async () => {
          let text: string | undefined;
          
          if(fieldName.startsWith('itinerary')) {
              text = form.getValues(fieldName as any);
          } else {
             text = form.getValues(`${fieldName}.${sourceLang}`);
          }
          
          if (!text) {
              toast({ variant: 'destructive', title: "No text to translate", description: `Please enter text in the source field first.`});
              return;
          }

          const targetLanguages = locales.filter(l => l !== sourceLang);
          const result = await callAI('translate', { text, sourceLanguage: sourceLang, targetLanguages });

          if (result && result.translations) {
              for (const [lang, translatedText] of Object.entries(result.translations)) {
                  if(fieldName.startsWith('itinerary') && dayIndex !== undefined) {
                      const field = fieldName.split('.').pop() as 'title' | 'description';
                      form.setValue(`itinerary.${dayIndex}.${field}.${lang}`, translatedText as string, { shouldValidate: true });
                  } else {
                      form.setValue(`${fieldName}.${lang}`, translatedText as string, { shouldValidate: true });
                  }
              }
              // This is a special case to auto-generate translated slugs from translated titles
              if (fieldName === 'title') {
                for (const lang of targetLanguages) {
                    const translatedTitle = result.translations[lang];
                    if (translatedTitle) {
                        form.setValue(`slug.${lang}`, slugify(translatedTitle), { shouldValidate: true });
                    }
                }
              }
               toast({ title: 'Success', description: 'Fields translated successfully.' });
          }
      });
  }

  const handleGenerateDescription = async (lang: string) => {
    startTransition(async () => {
      const title = form.getValues(`title.${lang}`);
      const keywords = form.getValues(`keywords.${lang}`);
      if (!title) {
        toast({
          variant: 'destructive',
          title: 'Title is Missing',
          description: `Please provide a title for ${lang.toUpperCase()} before generating a description.`,
        });
        return;
      }
      const result = await callAI('generate-description', { title, keywords, contentType: "Tour Description" });
      if (result && result.description) {
        form.setValue(`description.${lang}`, result.description);
        toast({ title: 'Success', description: `Description for ${lang.toUpperCase()} generated.` });
      }
    });
  };

  const handleGenerateAllSEO = async () => {
    startTransition(async () => {
        const content = form.getValues('description.en');
        const title = form.getValues('title.en');
        if (!content || !title) {
            toast({ variant: 'destructive', title: 'Content is Missing', description: `Please write an English title and description before generating SEO tags.`});
            return;
        }
        
        const result = await callAI('generate-meta-tags', { content, title });
        
        if (!result || !result.metaTags) return;
        
        form.setValue(`metaTitle.en`, result.metaTags.metaTitle);
        form.setValue(`metaDescription.en`, result.metaTags.metaDescription);
        form.setValue(`keywords.en`, result.metaTags.keywords);

        const targetLanguages = locales.filter(l => l !== 'en');
        const fieldsToTranslate: ('metaTitle'|'metaDescription'|'keywords')[] = ['metaTitle', 'metaDescription', 'keywords'];

        for (const field of fieldsToTranslate) {
            const text = result.metaTags[field];
            if (text) {
                const transResult = await callAI('translate', { text, sourceLanguage: 'en', targetLanguages });
                if (transResult && transResult.translations) {
                    for (const [lang, translatedText] of Object.entries(transResult.translations)) {
                        form.setValue(`${field}.${lang}`, translatedText as string);
                    }
                }
            }
        }
        toast({ title: 'Success', description: `All SEO fields generated and translated.` });
    });
  }

  const handleGenerateItinerary = async () => {
      const tourTitle = form.getValues('title.en');
      const tourDuration = form.getValues('duration_days');

      if (!tourTitle || !tourDuration) {
          toast({ variant: 'destructive', title: 'Missing Information', description: 'Please provide an English title and a duration in days before generating an itinerary.'});
          return;
      }
      
      startTransition(async () => {
          const result = await callAI('generate-itinerary', { tourTitle, tourDuration, lang: 'en' });
          if (result && result.itinerary) {
              const newItinerary = result.itinerary.map((day: any) => ({
                  day: day.day,
                  title: { en: day.title },
                  description: { en: day.description },
              }));
              replaceItinerary(newItinerary);
              toast({ title: 'Success', description: 'Itinerary generated for English.' });
          }
      });
  }

  const handleTranslateItinerary = async () => {
    const sourceLang = 'en';
    const targetLanguages = locales.filter(l => l !== sourceLang);
    if(targetLanguages.length === 0) {
        toast({ variant: 'destructive', title: 'No other languages', description: 'English is the only language configured.' });
        return;
    }

    startTransition(async () => {
        const itinerary = form.getValues('itinerary');
        if (!itinerary || itinerary.length === 0) {
            toast({ variant: 'destructive', title: 'Empty Itinerary', description: 'Please generate or add itinerary days first.'});
            return;
        }

        const updatedItinerary = [...itinerary];

        for (let i = 0; i < updatedItinerary.length; i++) {
            const day = updatedItinerary[i];
            const titleToTranslate = day.title?.[sourceLang];
            const descToTranslate = day.description?.[sourceLang];

            const [titleTranslations, descTranslations] = await Promise.all([
                titleToTranslate ? callAI('translate', { text: titleToTranslate, sourceLanguage: sourceLang, targetLanguages }) : Promise.resolve(null),
                descToTranslate ? callAI('translate', { text: descToTranslate, sourceLanguage: sourceLang, targetLanguages }) : Promise.resolve(null)
            ]);

            if (titleTranslations?.translations) {
                for (const [lang, text] of Object.entries(titleTranslations.translations)) {
                    updatedItinerary[i].title[lang] = text as string;
                }
            }
            
            if (descTranslations?.translations) {
                for (const [lang, text] of Object.entries(descTranslations.translations)) {
                    updatedItinerary[i].description[lang] = text as string;
                }
            }
        }
        
        replaceItinerary(updatedItinerary as any);
        toast({ title: 'Success', description: 'Itinerary translated to all languages.' });
    });
  }


  const addItineraryDay = () => {
    const emptyLocalized = locales.reduce((acc, lang) => ({...acc, [lang]: ''}), {});
    const newDay: ItineraryItem = {
      day: itineraryFields.length + 1,
      title: emptyLocalized,
      description: emptyLocalized,
    };
    appendItinerary(newDay as any);
  };


  const requiredMarker = <span className="text-destructive">*</span>;

  if (!languages.length || !allCategories.length) {
    return <Skeleton className="w-full h-screen" />;
  }
  
  return (
    <TooltipProvider>
    <Form {...form}>
      <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="space-y-8 pb-8">
        
        <FormField
          control={form.control}
          name="isPublished"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Publish Status</FormLabel>
                <FormDescription>
                  Make this tour visible on the public website.
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-label="Publish status"
                />
              </FormControl>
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
                <TabsContent key={lang.code} value={lang.code}>
                    <div className="space-y-4">
                        <FormField
                            control={form.control}
                            name={`title.${lang.code}` as const}
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center justify-between">
                                        <FormLabel>Title ({lang.name}) {requiredMarker}</FormLabel>
                                        <Tooltip>
                                            <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate('title', lang.code)} disabled={isPending}>{isPending ? <Loader2 className="animate-spin" /> :<Languages className="h-4 w-4" />}</Button></TooltipTrigger>
                                            <TooltipContent><p>Translate this title to all other languages</p></TooltipContent>
                                        </Tooltip>
                                    </div>
                                    <FormControl>
                                        <Input placeholder={`Tour title in ${lang.name}`} {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name={`slug.${lang.code}` as const}
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center justify-between">
                                        <FormLabel>Slug ({lang.name})</FormLabel>
                                    </div>
                                    <FormControl>
                                        <Input
                                            placeholder={`tour-slug-in-${lang.name}`}
                                            {...field}
                                            value={field.value || ''}
                                            onChange={(e) => {
                                                setIsSlugManuallyEdited(prev => ({ ...prev, [lang.code]: true }));
                                                field.onChange(e);
                                            }}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name={`description.${lang.code}` as const}
                            render={({ field }) => (
                                <FormItem>
                                     <div className="flex items-center justify-between">
                                        <FormLabel>Description ({lang.name})</FormLabel>
                                        <div className="flex items-center gap-1">
                                            <Tooltip>
                                                <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleGenerateDescription(lang.code)} disabled={isPending}>{isPending ? <Loader2 className="animate-spin" /> :<Sparkles className="h-4 w-4" />}</Button></TooltipTrigger>
                                                <TooltipContent><p>Generate a description from the title</p></TooltipContent>
                                            </Tooltip>
                                            <Tooltip>
                                                <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate('description', lang.code)} disabled={isPending}>{isPending ? <Loader2 className="animate-spin" /> :<Languages className="h-4 w-4" />}</Button></TooltipTrigger>
                                                <TooltipContent><p>Translate this description to all other languages</p></TooltipContent>
                                            </Tooltip>
                                        </div>
                                    </div>
                                    <FormControl>
                                        <MarkdownEditor 
                                            placeholder={`A brief description in ${lang.name}`}
                                            value={field.value || ''}
                                            onChange={field.onChange}
                                            rows={10} 
                                        />
                                    </FormControl>
                                    <FormDescription>Markdown is supported for rich text formatting.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </TabsContent>
            ))}
        </Tabs>

        <Card>
            <CardHeader><CardTitle>Pricing</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Base Price</FormLabel>
                            <FormControl>
                                <Input
                                    type="number"
                                    step="0.01"
                                    placeholder="0.00"
                                    {...field}
                                    value={field.value ?? ''}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="priceCurrency"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Currency</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a currency" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {allCurrencies.map((curr) => (
                                        <SelectItem key={curr.code} value={curr.code}>
                                            {curr.code.toUpperCase()} ({curr.symbol})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="duration_days"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Days</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 7" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="duration_nights"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nights</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 6" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
        
        <FormField
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
                <SingleImageSelector
                    label="Featured Image"
                    value={field.value || ''}
                    onChange={field.onChange}
                />
            )}
        />

        <FormField
            control={form.control}
            name="gallery"
            render={({ field }) => (
                <ImageGalleryInput
                    value={field.value || []}
                    onChange={field.onChange}
                />
            )}
        />
        

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="included"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Included</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter one item per line" {...field} rows={7} value={field.value ?? ''} />
                  </FormControl>
                  <FormDescription>List of items included in the tour price.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notIncluded"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Not Included</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter one item per line" {...field} rows={7} value={field.value ?? ''} />
                  </FormControl>
                  <FormDescription>List of items not included in the tour price.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
        
        <Card>
            <CardHeader>
                <CardTitle>Itinerary</CardTitle>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <FormDescription className="flex-grow">Add day-by-day details for the tour. Markdown supported.</FormDescription>
                    <div className="flex gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={handleGenerateItinerary} disabled={isPending}>
                             {isPending ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> :<Sparkles className="h-4 w-4 mr-2" />} Generate Itinerary (EN)
                        </Button>
                        <Button type="button" variant="outline" size="sm" onClick={handleTranslateItinerary} disabled={isPending}>
                            {isPending ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> :<Languages className="h-4 w-4 mr-2" />} Translate Itinerary
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {itineraryFields.map((field, index) => (
                <Card key={field.id} className="p-4 relative">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                             <h4 className="font-semibold">Day {index + 1}</h4>
                             <Button type="button" variant="ghost" size="icon" onClick={() => removeItinerary(index)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                        </div>
                        <FormField
                            control={form.control}
                            name={`itinerary.${index}.day`}
                            render={({ field }) => (
                            <FormItem hidden>
                                <FormControl>
                                <Input type="hidden" {...field} value={field.value ?? ''} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                         <Tabs defaultValue={languages[0]?.code || 'en'} className="w-full">
                            <TabsList>
                                {languages.map(lang => (
                                    <TabsTrigger key={`${field.id}-${lang.code}`} value={lang.code}>{lang.name}</TabsTrigger>
                                ))}
                            </TabsList>
                            {languages.map(lang => (
                                <TabsContent key={`${field.id}-${lang.code}`} value={lang.code} className="pt-4 space-y-4">
                                    <FormField
                                        control={form.control}
                                        name={`itinerary.${index}.title.${lang.code}`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <div className="flex items-center justify-between">
                                                    <FormLabel>Title ({lang.name}) {requiredMarker}</FormLabel>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate(`itinerary.${index}.title` as any, lang.code, index)} disabled={isPending}>{isPending ? <Loader2 className="animate-spin" /> :<Languages className="h-4 w-4" />}</Button></TooltipTrigger>
                                                        <TooltipContent><p>Translate this title</p></TooltipContent>
                                                    </Tooltip>
                                                </div>
                                                <FormControl>
                                                    <Input placeholder={`Day ${index + 1} title in ${lang.name}`} {...field} value={field.value ?? ''} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name={`itinerary.${index}.description.${lang.code}`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <div className="flex items-center justify-between">
                                                    <FormLabel>Description ({lang.name})</FormLabel>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate(`itinerary.${index}.description` as any, lang.code, index)} disabled={isPending}>{isPending ? <Loader2 className="animate-spin" /> :<Languages className="h-4 w-4" />}</Button></TooltipTrigger>
                                                        <TooltipContent><p>Translate this description</p></TooltipContent>
                                                    </Tooltip>
                                                </div>
                                                <FormControl>
                                                    <MarkdownEditor 
                                                        placeholder={`Day ${index + 1} activities in ${lang.name}`}
                                                        value={field.value || ''}
                                                        onChange={field.onChange}
                                                        rows={5} 
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </TabsContent>
                             ))}
                        </Tabs>
                    </div>
                </Card>
                ))}
                 <Button type="button" variant="outline" onClick={addItineraryDay}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Itinerary Day
                </Button>
            </CardContent>
        </Card>


         <Card>
            <CardHeader>
                <CardTitle>Categories</CardTitle>
                <FormDescription>Select categories for this tour.</FormDescription>
            </CardHeader>
            <CardContent>
                <FormField
                    control={form.control}
                    name="categoryIds"
                    render={() => (
                        <FormItem className="space-y-4">
                            {parentCategories.map((parentCat) => (
                                <div key={parentCat.id}>
                                    <h3 className="font-semibold mb-2">{parentCat.name?.['en'] || parentCat.slug?.['en']}</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 pl-4">
                                        {(childCategoriesByParentId[parentCat.id] || []).map(childCat => (
                                            <FormField
                                                key={childCat.id}
                                                control={form.control}
                                                name="categoryIds"
                                                render={({ field }) => (
                                                    <FormItem
                                                        className="flex flex-row items-start space-x-3 space-y-0"
                                                    >
                                                        <FormControl>
                                                            <Checkbox
                                                                checked={field.value?.includes(childCat.id)}
                                                                onCheckedChange={(checked) => {
                                                                    return checked
                                                                        ? field.onChange([...(field.value || []), childCat.id])
                                                                        : field.onChange(
                                                                            field.value?.filter(
                                                                                (value) => value !== childCat.id
                                                                            )
                                                                        );
                                                                }}
                                                            />
                                                        </FormControl>
                                                        <FormLabel className="font-normal">
                                                            {childCat.name?.['en'] || childCat.slug?.['en']}
                                                        </FormLabel>
                                                    </FormItem>
                                                )}
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>SEO Details</CardTitle>
                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <FormDescription className="flex-grow">Fill in the SEO details for better search engine visibility.</FormDescription>
                    <Button type="button" variant="outline" size="sm" onClick={handleGenerateAllSEO} disabled={isPending}>
                        {isPending ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Wand className="h-4 w-4 mr-2" />} Generate All SEO Fields
                    </Button>
                </div>
            </CardHeader>
            <CardContent className='space-y-4'>
                 <Tabs defaultValue={languages[0]?.code || 'en'} className="w-full">
                    <TabsList>
                        {languages.map(lang => (
                            <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
                        ))}
                    </TabsList>
                    {languages.map(lang => (
                        <TabsContent key={lang.code} value={lang.code} className="pt-4">
                             <div className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name={`metaTitle.${lang.code}` as const}
                                    render={({ field }) => (
                                        <FormItem>
                                            <div className="flex items-center justify-between">
                                                <FormLabel>SEO Title ({lang.name})</FormLabel>
                                                <Tooltip>
                                                    <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate('metaTitle', lang.code)} disabled={isPending}>{isPending ? <Loader2 className="animate-spin" /> :<Languages className="h-4 w-4" />}</Button></TooltipTrigger>
                                                    <TooltipContent><p>Translate this title</p></TooltipContent>
                                                </Tooltip>
                                            </div>
                                            <FormControl>
                                                <Input placeholder={`SEO title in ${lang.name}`} {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name={`metaDescription.${lang.code}` as const}
                                    render={({ field }) => (
                                        <FormItem>
                                            <div className="flex items-center justify-between">
                                                <FormLabel>Meta Description ({lang.name})</FormLabel>
                                                <Tooltip>
                                                    <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate('metaDescription', lang.code)} disabled={isPending}>{isPending ? <Loader2 className="animate-spin" /> :<Languages className="h-4 w-4" />}</Button></TooltipTrigger>
                                                    <TooltipContent><p>Translate this description</p></TooltipContent>
                                                </Tooltip>
                                            </div>
                                            <FormControl>
                                                <Textarea placeholder={`Meta description in ${lang.name}`} {...field} value={field.value || ''}/>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name={`keywords.${lang.code}` as const}
                                    render={({ field }) => (
                                        <FormItem>
                                            <div className="flex items-center justify-between">
                                                <FormLabel>Keywords ({lang.name})</FormLabel>
                                                <Tooltip>
                                                    <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate('keywords', lang.code)} disabled={isPending}>{isPending ? <Loader2 className="animate-spin" /> :<Languages className="h-4 w-4" />}</Button></TooltipTrigger>
                                                    <TooltipContent><p>Translate these keywords</p></TooltipContent>
                                                </Tooltip>
                                            </div>
                                            <FormControl>
                                                <Input placeholder={`keyword1, keyword2, ... in ${lang.name}`} {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormDescription>
                                                Comma-separated keywords.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                             </div>
                        </TabsContent>
                    ))}
                 </Tabs>
            </CardContent>
        </Card>


        <div className="flex justify-end gap-2 fixed bottom-0 right-0 p-4 bg-background/80 backdrop-blur-sm w-full md:w-[calc(100vw_-_var(--sidebar-width)_-_1rem)] border-t">
            <Button variant="outline" type="button" onClick={onCancel} disabled={isSaving}>Cancel</Button>
            <Button type="button" onClick={() => handleSave(true)} disabled={isSaving || !tour}>
                {isSaving ? 'Saving...' : 'Save & Continue Editing'}
            </Button>
            <Button type="button" onClick={() => handleSave(false)} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save and Close'}
            </Button>
        </div>
      </form>
    </Form>
    </TooltipProvider>
  );
}
