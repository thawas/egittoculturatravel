'use client';

import { useTransition, useMemo, useEffect, useState } from 'react';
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
import { Language } from '@/lib/definitions';
import { saveContentClient, getLocalizationsClient, getLocalizationConfigClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MarkdownEditor from '../../tours/_components/MarkdownEditor';
import SingleImageSelector from '../../tours/_components/SingleImageSelector';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Award, Target, Users, Heart, Sparkles, Languages } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';

const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const pointSchema = z.object({
  icon: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
});

const aboutPageSchema = (locales: string[]) => z.object({
    hero: z.object({
        subtitle: createOptionalLocalizedStringSchema(locales),
        title: createOptionalLocalizedStringSchema(locales),
        imageUrl: z.string().url().or(z.literal('')).optional(),
    }),
    mission: z.object({
        title: createOptionalLocalizedStringSchema(locales),
        text: createOptionalLocalizedStringSchema(locales),
        imageUrl: z.string().url().or(z.literal('')).optional(),
    }),
    why_choose_us: z.object({
        title: createOptionalLocalizedStringSchema(locales),
        points: z.object({
            point1: pointSchema,
            point2: pointSchema,
            point3: pointSchema,
            point4: pointSchema,
        })
    }),
    founder: z.object({
        title: createOptionalLocalizedStringSchema(locales),
        name: z.string().optional(),
        text: createOptionalLocalizedStringSchema(locales),
        imageUrl: z.string().url().or(z.literal('')).optional(),
    }),
    cta: z.object({
        title: createOptionalLocalizedStringSchema(locales),
        subtitle: createOptionalLocalizedStringSchema(locales),
    }),
});

type AboutPageFormValues = z.infer<ReturnType<typeof aboutPageSchema>>;

const icons = [
  { value: 'Award', label: 'Award', icon: Award },
  { value: 'Target', label: 'Target', icon: Target },
  { value: 'Users', label: 'Users', icon: Users },
  { value: 'Heart', label: 'Heart', icon: Heart },
];

export default function AboutPageAdmin() {
    const [isPending, startTransition] = useTransition();
    const [languages, setLanguages] = useState<Language[]>([]);
    const [loading, setLoading] = useState(true);

    const locales = useMemo(() => languages.map(l => l.code), [languages]);
    const formSchema = aboutPageSchema(locales);

    const emptyLocalized = useMemo(() => locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {}), [locales]);
    const form = useForm<AboutPageFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            hero: { subtitle: emptyLocalized, title: emptyLocalized, imageUrl: '' },
            mission: { title: emptyLocalized, text: emptyLocalized, imageUrl: '' },
            why_choose_us: {
                title: emptyLocalized,
                points: {
                    point1: { icon: 'Award', title: '', description: '' },
                    point2: { icon: 'Target', title: '', description: '' },
                    point3: { icon: 'Users', title: '', description: '' },
                    point4: { icon: 'Heart', title: '', description: '' },
                }
            },
            founder: { title: emptyLocalized, name: '', text: emptyLocalized, imageUrl: '' },
            cta: { title: emptyLocalized, subtitle: emptyLocalized },
        },
    });

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const [allContent, localizationConfig] = await Promise.all([
                getLocalizationsClient(),
                getLocalizationConfigClient()
            ]);

            const validLanguages = (localizationConfig?.languages || []).filter(l => l.code && l.name);
            setLanguages(validLanguages);
            const currentLocales = validLanguages.map(l => l.code);
            const emptyLoc = currentLocales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

            const aboutContent = allContent.find(c => c.key === 'about_page');
            if (aboutContent?.value) {
                const values = aboutContent.value as any;
                form.reset({
                    hero: { ...values.hero, subtitle: values.hero?.subtitle || emptyLoc, title: values.hero?.title || emptyLoc },
                    mission: { ...values.mission, title: values.mission?.title || emptyLoc, text: values.mission?.text || emptyLoc },
                    why_choose_us: {
                        ...values.why_choose_us,
                        title: values.why_choose_us?.title || emptyLoc,
                        points: {
                           point1: values.why_choose_us?.points?.point1 || { icon: 'Award', title: '', description: '' },
                           point2: values.why_choose_us?.points?.point2 || { icon: 'Target', title: '', description: '' },
                           point3: values.why_choose_us?.points?.point3 || { icon: 'Users', title: '', description: '' },
                           point4: values.why_choose_us?.points?.point4 || { icon: 'Heart', title: '', description: '' },
                        }
                    },
                    founder: { ...values.founder, title: values.founder?.title || emptyLoc, text: values.founder?.text || emptyLoc },
                    cta: { ...values.cta, title: values.cta?.title || emptyLoc, subtitle: values.cta?.subtitle || emptyLoc },
                });
            }
            setLoading(false);
        };
        fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    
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
    };
    
    const handleTranslate = async (fieldName: any, sourceLang: string) => {
      startTransition(async () => {
          const text = form.getValues(fieldName);
          if (!text) {
              toast({ variant: 'destructive', title: "No text to translate", description: `Please enter text in the source field first.`});
              return;
          }
          const targetLanguages = locales.filter(l => l !== sourceLang);
          const result = await callAI('translate', { text, sourceLanguage: sourceLang, targetLanguages });
          if (result && result.translations) {
              const basePath = fieldName.substring(0, fieldName.lastIndexOf('.'));
              for (const [lang, translatedText] of Object.entries(result.translations)) {
                  form.setValue(`${basePath}.${lang}`, translatedText as string);
              }
              toast({ title: 'Success', description: 'Field translated successfully.' });
          }
      });
    }

    const processSubmit = (values: AboutPageFormValues) => {
        startTransition(async () => {
            try {
                await saveContentClient({ key: 'about_page', value: values as any }, 'about_page');
                toast({ title: 'Success', description: 'About page content has been updated.' });
            } catch (error) {
                toast({ variant: 'destructive', title: 'Error', description: 'Failed to save about page content.' });
            }
        });
    };
    
    if (loading) {
        return (
            <div className="container mx-auto py-8 w-full">
                 <Skeleton className="h-10 w-1/2 mb-8" />
                 <div className="space-y-6">
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-64 w-full" />
                 </div>
            </div>
        )
    }

    return (
        <TooltipProvider>
        <div className="container mx-auto py-8 w-full">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold">About Us Page Content</h1>
                    <p className="text-muted-foreground mt-2">Manage the content for your "About Us" page.</p>
                </div>
            </div>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
                    <Card>
                        <CardHeader><CardTitle>Hero Section</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                             <Tabs defaultValue={languages[0]?.code || 'en'}>
                                <TabsList>
                                    {languages.map(lang => <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>)}
                                </TabsList>
                                {languages.map(lang => (
                                <TabsContent key={lang.code} value={lang.code} className="pt-4 space-y-4">
                                     <FormField control={form.control} name={`hero.subtitle.${lang.code}`} render={({ field }) => (
                                        <FormItem>
                                            <div className="flex items-center justify-between">
                                                <FormLabel>Subtitle ({lang.name})</FormLabel>
                                                <Tooltip>
                                                    <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate(`hero.subtitle.${lang.code}`, lang.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                                                    <TooltipContent><p>Translate subtitle</p></TooltipContent>
                                                </Tooltip>
                                            </div>
                                            <FormControl><Input {...field} value={field.value || ''}/></FormControl>
                                        </FormItem>
                                    )} />
                                     <FormField control={form.control} name={`hero.title.${lang.code}`} render={({ field }) => (
                                        <FormItem>
                                            <div className="flex items-center justify-between">
                                                <FormLabel>Title ({lang.name})</FormLabel>
                                                 <Tooltip>
                                                    <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate(`hero.title.${lang.code}`, lang.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                                                    <TooltipContent><p>Translate title</p></TooltipContent>
                                                </Tooltip>
                                            </div>
                                            <FormControl><MarkdownEditor value={field.value || ''} onChange={field.onChange} rows={3} /></FormControl>
                                        </FormItem>
                                    )} />
                                </TabsContent>
                                ))}
                            </Tabs>
                            <FormField control={form.control} name="hero.imageUrl" render={({ field }) => (
                                <SingleImageSelector label="Hero Image" value={field.value || ''} onChange={url => field.onChange(url)} />
                            )} />
                        </CardContent>
                    </Card>

                     <Card>
                        <CardHeader><CardTitle>Mission Section</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <Tabs defaultValue={languages[0]?.code || 'en'}>
                                <TabsList>{languages.map(l => <TabsTrigger value={l.code} key={l.code}>{l.name}</TabsTrigger>)}</TabsList>
                                {languages.map(l => (
                                    <TabsContent value={l.code} key={l.code} className="pt-4 space-y-4">
                                        <FormField control={form.control} name={`mission.title.${l.code}`} render={({field}) => (
                                            <FormItem>
                                                <div className="flex items-center justify-between">
                                                    <FormLabel>Title ({l.name})</FormLabel>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate(`mission.title.${l.code}`, l.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                                                        <TooltipContent><p>Translate title</p></TooltipContent>
                                                    </Tooltip>
                                                </div>
                                                <FormControl><MarkdownEditor value={field.value || ''} onChange={field.onChange} rows={2} /></FormControl>
                                            </FormItem>
                                        )} />
                                        <FormField control={form.control} name={`mission.text.${l.code}`} render={({field}) => (
                                            <FormItem>
                                                <div className="flex items-center justify-between">
                                                    <FormLabel>Text ({l.name})</FormLabel>
                                                     <Tooltip>
                                                        <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate(`mission.text.${l.code}`, l.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                                                        <TooltipContent><p>Translate text</p></TooltipContent>
                                                    </Tooltip>
                                                </div>
                                                <FormControl><MarkdownEditor value={field.value || ''} onChange={field.onChange} rows={8} /></FormControl>
                                            </FormItem>
                                        )} />
                                    </TabsContent>
                                ))}
                            </Tabs>
                             <FormField control={form.control} name="mission.imageUrl" render={({ field }) => (
                                <SingleImageSelector label="Mission Image" value={field.value || ''} onChange={url => field.onChange(url)} />
                            )} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Why Choose Us Section</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <Tabs defaultValue={languages[0]?.code || 'en'}>
                                <TabsList>{languages.map(l => <TabsTrigger value={l.code} key={l.code}>{l.name}</TabsTrigger>)}</TabsList>
                                 {languages.map(l => (
                                    <TabsContent key={l.code} value={l.code} className="pt-4">
                                        <FormField control={form.control} name={`why_choose_us.title.${l.code}`} render={({field}) => (
                                            <FormItem>
                                                 <div className="flex items-center justify-between">
                                                    <FormLabel>Section Title ({l.name})</FormLabel>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate(`why_choose_us.title.${l.code}`, l.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                                                        <TooltipContent><p>Translate section title</p></TooltipContent>
                                                    </Tooltip>
                                                </div>
                                                <FormControl><MarkdownEditor value={field.value || ''} onChange={field.onChange} rows={2} /></FormControl>
                                            </FormItem>
                                        )} />
                                    </TabsContent>
                                ))}
                            </Tabs>
                            <div className="grid md:grid-cols-2 gap-6">
                                {([1,2,3,4] as const).map(i => (
                                    <Card key={i} className="p-4">
                                        <h4 className="font-semibold mb-4">Point {i}</h4>
                                        <div className="space-y-4">
                                            <FormField control={form.control} name={`why_choose_us.points.point${i}.icon`} render={({field}) => (
                                                <FormItem>
                                                    <FormLabel>Icon</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                                        <SelectContent>
                                                            {icons.map(icon => <SelectItem key={icon.value} value={icon.value}>{icon.label}</SelectItem>)}
                                                        </SelectContent>
                                                    </Select>
                                                </FormItem>
                                            )} />
                                            <FormField control={form.control} name={`why_choose_us.points.point${i}.title`} render={({field}) => (
                                                <FormItem>
                                                    <FormLabel>Title</FormLabel>
                                                    <FormControl><Input {...field} value={field.value || ''}/></FormControl>
                                                </FormItem>
                                            )} />
                                             <FormField control={form.control} name={`why_choose_us.points.point${i}.description`} render={({field}) => (
                                                <FormItem>
                                                    <FormLabel>Description</FormLabel>
                                                    <FormControl><Textarea {...field} value={field.value || ''}/></FormControl>
                                                </FormItem>
                                            )} />
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                     <Card>
                        <CardHeader><CardTitle>Founder Section</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                             <Tabs defaultValue={languages[0]?.code || 'en'}>
                                <TabsList>{languages.map(l => <TabsTrigger value={l.code} key={l.code}>{l.name}</TabsTrigger>)}</TabsList>
                                {languages.map(l => (
                                    <TabsContent value={l.code} key={l.code} className="pt-4 space-y-4">
                                        <FormField control={form.control} name={`founder.title.${l.code}`} render={({field}) => (
                                            <FormItem>
                                                 <div className="flex items-center justify-between">
                                                    <FormLabel>Title ({l.name})</FormLabel>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate(`founder.title.${l.code}`, l.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                                                        <TooltipContent><p>Translate title</p></TooltipContent>
                                                    </Tooltip>
                                                </div>
                                                <FormControl><MarkdownEditor value={field.value || ''} onChange={field.onChange} rows={2} /></FormControl>
                                            </FormItem>
                                        )} />
                                        <FormField control={form.control} name={`founder.text.${l.code}`} render={({field}) => (
                                            <FormItem>
                                                <div className="flex items-center justify-between">
                                                    <FormLabel>Text ({l.name})</FormLabel>
                                                     <Tooltip>
                                                        <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate(`founder.text.${l.code}`, l.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                                                        <TooltipContent><p>Translate text</p></TooltipContent>
                                                    </Tooltip>
                                                </div>
                                                <FormControl><MarkdownEditor value={field.value || ''} onChange={field.onChange} rows={8} /></FormControl>
                                            </FormItem>
                                        )} />
                                    </TabsContent>
                                ))}
                            </Tabs>
                            <FormField control={form.control} name="founder.name" render={({field}) => (
                                <FormItem><FormLabel>Founder Name</FormLabel><FormControl><Input {...field} value={field.value || ''}/></FormControl></FormItem>
                            )} />
                             <FormField control={form.control} name="founder.imageUrl" render={({ field }) => (
                                <SingleImageSelector label="Founder Image" value={field.value || ''} onChange={url => field.onChange(url)} />
                            )} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>CTA Section</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <Tabs defaultValue={languages[0]?.code || 'en'}>
                                <TabsList>{languages.map(l => <TabsTrigger value={l.code} key={l.code}>{l.name}</TabsTrigger>)}</TabsList>
                                {languages.map(l => (
                                     <TabsContent value={l.code} key={l.code} className="pt-4 space-y-4">
                                        <FormField control={form.control} name={`cta.title.${l.code}`} render={({field}) => (
                                            <FormItem>
                                                <div className="flex items-center justify-between">
                                                    <FormLabel>Title ({l.name})</FormLabel>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate(`cta.title.${l.code}`, l.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                                                        <TooltipContent><p>Translate title</p></TooltipContent>
                                                    </Tooltip>
                                                </div>
                                                <FormControl><MarkdownEditor value={field.value || ''} onChange={field.onChange} rows={2} /></FormControl>
                                            </FormItem>
                                        )} />
                                        <FormField control={form.control} name={`cta.subtitle.${l.code}`} render={({field}) => (
                                            <FormItem>
                                                <div className="flex items-center justify-between">
                                                    <FormLabel>Subtitle ({l.name})</FormLabel>
                                                     <Tooltip>
                                                        <TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate(`cta.subtitle.${l.code}`, l.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button></TooltipTrigger>
                                                        <TooltipContent><p>Translate subtitle</p></TooltipContent>
                                                    </Tooltip>
                                                </div>
                                                <FormControl><Textarea {...field} value={field.value || ''}/></FormControl>
                                            </FormItem>
                                        )} />
                                     </TabsContent>
                                ))}
                            </Tabs>
                        </CardContent>
                    </Card>

                    <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save About Page'}</Button>
                </form>
            </Form>
        </div>
        </TooltipProvider>
    );
}
