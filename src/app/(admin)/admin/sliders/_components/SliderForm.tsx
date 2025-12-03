
'use client';

import { useTransition, useMemo, useState, useEffect } from 'react';
import { useForm, FieldErrors } from 'react-hook-form';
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
import { Textarea } from '@/components/ui/textarea';
import { Slider, Language, Tour, Post, Category } from '@/lib/definitions';
import { saveSliderClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Sparkles, Languages } from 'lucide-react';
import React from 'react';
import { Switch } from '@/components/ui/switch';
import SingleImageSelector from '../../tours/_components/SingleImageSelector';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup } from '@/components/ui/select';
import { getToursClient, getPostsClient, getCategoriesClient } from '@/lib/client-data';

const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const getFormSchema = (locales: string[]) => z.object({
  title: createOptionalLocalizedStringSchema(locales),
  description: createOptionalLocalizedStringSchema(locales),
  buttonText: createOptionalLocalizedStringSchema(locales),
  imageUrl: z.string().min(1, 'Image URL is required.').url('Must be a valid URL.'),
  buttonUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  order: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? 0 : Number(val),
    z.number().min(0, 'Order must be a non-negative number').optional()
  ),
  overlayColor: z.string().optional(),
  overlayOpacity: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : Number(val),
    z.number({ invalid_type_error: "Opacity must be a number" }).min(0).max(100, 'Opacity must be between 0 and 100').optional()
  ),
  isPublished: z.boolean().default(true),
});

type SliderFormProps = {
  slider?: Slider | null;
  languages: Language[];
  onFormSubmit: () => void;
};

export default function SliderForm({ slider, languages, onFormSubmit }: SliderFormProps) {
  const [isPending, startTransition] = useTransition();
  const [tours, setTours] = useState<Tour[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoadingLinks, setIsLoadingLinks] = useState(true);
  const [selectedLinkType, setSelectedLinkType] = useState<string>('');
  
  const locales = languages.map(l => l.code);
  const formSchema = getFormSchema(locales);
  type SliderFormValues = z.infer<typeof formSchema>;

  const emptyLocalized = useMemo(() => locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {}), [locales]);
  const defaultLang = languages.find(l => l.published)?.code || 'en';

  const form = useForm<SliderFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: slider ? {
      title: slider.title || emptyLocalized,
      description: slider.description || emptyLocalized,
      buttonText: slider.buttonText || emptyLocalized,
      imageUrl: slider.imageUrl,
      buttonUrl: slider.buttonUrl || '',
      order: slider.order || 0,
      overlayColor: slider.overlayColor || '#000000',
      overlayOpacity: slider.overlayOpacity,
      isPublished: slider.isPublished,
    } : {
      title: emptyLocalized,
      description: emptyLocalized,
      buttonText: emptyLocalized,
      imageUrl: '',
      buttonUrl: '',
      order: 0,
      overlayColor: '#000000',
      overlayOpacity: 30,
      isPublished: true,
    },
    mode: 'onChange',
  });
  
  useEffect(() => {
    async function fetchLinkData() {
        setIsLoadingLinks(true);
        const [tourData, postData] = await Promise.all([
            getToursClient(),
            getPostsClient(true),
        ]);
        setTours(tourData);
        setPosts(postData);
        setIsLoadingLinks(false);
    }
    fetchLinkData();
  }, []);

  const staticPages = [
    { label: 'All Tours', value: `/${defaultLang}/tours` },
    { label: 'Blog', value: `/${defaultLang}/blog` },
    { label: 'About Us', value: `/${defaultLang}/about` },
    { label: 'Contact Us', value: `/${defaultLang}/contact` },
    { label: 'Trip Planner', value: `/${defaultLang}/trip-planner` },
  ];

  const handleLinkTypeChange = (type: string) => {
    setSelectedLinkType(type);
    // Don't clear the URL here, allow user to see what was previously selected
  };
  
  const handleItemSelectChange = (url: string) => {
    form.setValue('buttonUrl', url, { shouldValidate: true });
  }

  const callAI = async (action: string, payload: any) => {
    try {
        const response = await fetch('/api/ai-content', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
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
  }

   const handleTranslate = async (fieldName: 'title' | 'description' | 'buttonText', sourceLang: string) => {
      startTransition(async () => {
          const text = form.getValues(`${fieldName}.${sourceLang}`);
          if (!text) {
              toast({ variant: 'destructive', title: "No text to translate", description: `Please enter text in the source field first.`});
              return;
          }
          const targetLanguages = locales.filter(l => l !== sourceLang);
          const result = await callAI('translate', { text, sourceLanguage: sourceLang, targetLanguages });
          if (result && result.translations) {
              for (const [lang, translatedText] of Object.entries(result.translations)) {
                  form.setValue(`${fieldName}.${lang}`, translatedText as string);
              }
              toast({ title: 'Success', description: 'Fields translated successfully.' });
          }
      });
  }

  const handleGenerateDescription = async (lang: string) => {
    startTransition(async () => {
        const title = form.getValues(`title.${lang}`);
        if (!title) {
            toast({ variant: 'destructive', title: 'Title is Missing', description: `Please provide a title for ${lang.toUpperCase()} before generating content.`});
            return;
        }
        const result = await callAI('generate-description', { context: { title, contentType: 'Hero Slider' } });
        if (result && result.description) {
            form.setValue(`description.${lang}`, result.description);
            toast({ title: 'Success', description: `Description for ${lang.toUpperCase()} generated.` });
        }
    });
  };

  const processSubmit = (values: SliderFormValues) => {
    startTransition(async () => {
        try {
            await saveSliderClient(values, slider?.id);
            toast({
                title: "Success",
                description: `Slide has been ${slider ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error("Error saving slide:", error);
            toast({
                variant: "destructive",
                title: "Error Saving Slide",
                description: (error as Error).message || "An unexpected error occurred. Please check the console.",
            });
        }
    });
  }

  const formErrors = form.formState.errors;

  return (
    <TooltipProvider>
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
                name={`title.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Title ({lang.name})</FormLabel>
                       <Tooltip>
                          <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate('title', lang.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                          <TooltipContent><p>Translate this title</p></TooltipContent>
                      </Tooltip>
                    </div>
                    <FormControl>
                      <Input placeholder={`Slide title in ${lang.name}`} {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`description.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                     <div className="flex items-center justify-between">
                        <FormLabel>Description ({lang.name})</FormLabel>
                        <div className="flex items-center gap-1">
                           <Tooltip>
                              <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleGenerateDescription(lang.code)} disabled={isPending}><Sparkles className="h-4 w-4" /></Button></TooltipTrigger>
                              <TooltipContent><p>Generate description from title</p></TooltipContent>
                          </Tooltip>
                          <Tooltip>
                              <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate('description', lang.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                              <TooltipContent><p>Translate this description</p></TooltipContent>
                          </Tooltip>
                        </div>
                    </div>
                    <FormControl>
                      <Textarea placeholder={`Slide description in ${lang.name}`} {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name={`buttonText.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Button Text ({lang.name})</FormLabel>
                       <Tooltip>
                          <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate('buttonText', lang.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                          <TooltipContent><p>Translate this button text</p></TooltipContent>
                      </Tooltip>
                    </div>
                    <FormControl>
                      <Input placeholder={`e.g. Explore Now`} {...field} value={field.value || ''} />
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
            name="imageUrl"
            render={({ field }) => (
                <SingleImageSelector
                    label="Image"
                    value={field.value}
                    onChange={(url) => form.setValue('imageUrl', url, { shouldValidate: true })}
                />
            )}
        />

        <FormField
          control={form.control}
          name='buttonUrl'
          render={({ field }) => (
            <FormItem>
                <FormLabel>Button URL</FormLabel>
                <div className="flex flex-col sm:flex-row gap-2">
                    <Select onValueChange={handleLinkTypeChange} disabled={isLoadingLinks}>
                        <SelectTrigger className="w-full sm:w-[180px]">
                            <SelectValue placeholder="Select content type" />
                        </SelectTrigger>
                        <SelectContent>
                             <SelectItem value="static">Static Page</SelectItem>
                             <SelectItem value="tours">Tour</SelectItem>
                             <SelectItem value="posts">Post</SelectItem>
                        </SelectContent>
                    </Select>
                     <Select onValueChange={handleItemSelectChange} disabled={!selectedLinkType || isLoadingLinks}>
                        <SelectTrigger className="flex-grow">
                            <SelectValue placeholder="Select a page or item..." />
                        </SelectTrigger>
                        <SelectContent>
                            {selectedLinkType === 'static' && staticPages.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                            {selectedLinkType === 'tours' && tours.map(t => <SelectItem key={t.id} value={`/${defaultLang}/tours/${t.slug[defaultLang] || t.slug['en']}`}>{t.title[defaultLang] || t.title['en']}</SelectItem>)}
                            {selectedLinkType === 'posts' && posts.map(p => <SelectItem key={p.id} value={`/${defaultLang}/blog/${p.slug[defaultLang] || p.slug['en']}`}>{p.title[defaultLang] || p.title['en']}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                 <div className="relative flex items-center mt-2">
                    <div className="flex-grow border-t border-gray-300"></div>
                    <span className="flex-shrink mx-4 text-xs text-gray-500 uppercase">Or</span>
                    <div className="flex-grow border-t border-gray-300"></div>
                </div>
                <FormControl>
                    <Input type="url" placeholder='Manually enter a full URL' {...field} value={field.value || ''} className="mt-2" />
                </FormControl>
                <FormDescription>Select a page from the dropdowns, or manually enter a full URL.</FormDescription>
                <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='order'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Order</FormLabel>
              <FormControl>
                <Input type="number" placeholder='0' {...field} value={field.value ?? ''} />
              </FormControl>
              <FormDescription>The display order of the slide (lower numbers appear first).</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
            control={form.control}
            name='overlayColor'
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Overlay Color</FormLabel>
                    <FormControl>
                        <div className="flex items-center gap-2">
                            <Input type="color" {...field} className="w-12 h-10 p-1" value={field.value || '#000000'}/>
                            <Input type="text" {...field} placeholder="#000000" value={field.value || '#000000'} />
                        </div>
                    </FormControl>
                    <FormDescription>The color of the overlay on top of the image.</FormDescription>
                    <FormMessage />
                </FormItem>
            )}
        />
        <FormField
          control={form.control}
          name='overlayOpacity'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Overlay Opacity (%)</FormLabel>
              <FormControl>
                <Input type="number" min="0" max="100" placeholder='30' {...field} value={field.value ?? ''} />
              </FormControl>
              <FormDescription>A value from 0 (transparent) to 100 (opaque).</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="isPublished"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Published Status</FormLabel>
                <FormDescription>
                  Make this slide visible on the live homepage.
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
        
        {Object.keys(formErrors).length > 0 && (
             <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Form Errors</AlertTitle>
                <AlertDescription>
                    <ul className="list-disc pl-5">
                    {Object.entries(formErrors).map(([key, error]) => {
                        let errorMessage = 'An error occurred';
                        if (typeof error === 'object' && error !== null && 'message' in error) {
                            errorMessage = error.message as string;
                        } else if (typeof error === 'object' && error !== null) {
                            // Handle nested localized string errors
                            const langError = Object.values(error).find(e => e && e.message);
                            if(langError) errorMessage = langError.message;
                        }
                        return <li key={key}>{`${key}: ${errorMessage}`}</li>;
                    })}
                    </ul>
                </AlertDescription>
            </Alert>
        )}

        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Slide'}</Button>
      </form>
    </Form>
    </TooltipProvider>
  );
}
