'use client';

import { useEffect, useTransition, useState } from 'react';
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
import { Post, Language } from '@/lib/definitions';
import { savePostClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SingleImageSelector from '../../tours/_components/SingleImageSelector';
import MarkdownEditor from '../../tours/_components/MarkdownEditor';
import { Languages, Sparkles, Wand } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useFirebase } from '@/firebase';


const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const createRequiredLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
).refine(data => Object.values(data).some(v => v && v.length > 0), {
  message: 'At least one language must have a value',
  path: [locales[0] || 'en'],
});


const getFormSchema = (locales: string[]) => z.object({
  title: createRequiredLocalizedStringSchema(locales),
  slug: createRequiredLocalizedStringSchema(locales),
  content: createRequiredLocalizedStringSchema(locales),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  isPublished: z.boolean().default(false),
  author: z.string().optional(),
  seo: z.object({
    metaTitle: createOptionalLocalizedStringSchema(locales),
    metaDescription: createOptionalLocalizedStringSchema(locales),
    keywords: createOptionalLocalizedStringSchema(locales),
  }).optional(),
});


type PostFormProps = {
  post?: Post | null;
  onFormSubmit: () => void;
  languages: Language[];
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

const getInitialValues = (post: Post | null | undefined, locales: string[]) => {
    const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});
    return {
        title: post?.title || emptyLocalized,
        slug: post?.slug || emptyLocalized,
        content: post?.content || emptyLocalized,
        imageUrl: post?.imageUrl || '',
        isPublished: post?.isPublished || false,
        author: post?.author || '',
        seo: {
            metaTitle: post?.seo?.metaTitle || emptyLocalized,
            metaDescription: post?.seo?.metaDescription || emptyLocalized,
            keywords: post?.seo?.keywords || emptyLocalized,
        }
    };
}


export default function PostForm({ post, onFormSubmit, languages }: PostFormProps) {
  const [isPending, startTransition] = useTransition();
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState<{ [key: string]: boolean }>(
    languages.reduce((acc, lang) => ({ ...acc, [lang.code]: !!post?.slug?.[lang.code] }), {})
  );
  const { user } = useFirebase();
  
  const locales = languages.map(l => l.code);
  const formSchema = getFormSchema(locales);
  type PostFormValues = z.infer<typeof formSchema>;

  const form = useForm<PostFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getInitialValues(post, locales)
  });

  useEffect(() => {
      form.reset(getInitialValues(post, locales));
      setIsSlugManuallyEdited(languages.reduce((acc, lang) => ({ ...acc, [lang.code]: !!post?.slug?.[lang.code] }), {}));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post, form.reset]);
  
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


  const processSubmit = async (values: PostFormValues) => {
      startTransition(async () => {
        try {
            await savePostClient(values, post?.id);
            toast({
                title: "Success",
                description: `Post has been ${post ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save post. ${(error as Error).message}`,
            });
        }
      });
  }

  if (languages.length === 0) {
      return <p>Loading language settings...</p>;
  }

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
  }

  const handleTranslate = async (fieldName: 'title' | 'content' | `seo.${'metaTitle' | 'metaDescription' | 'keywords'}`, sourceLang: string) => {
      startTransition(async () => {
          const text = form.getValues(`${fieldName}.${sourceLang}`);
          if (!text) {
              toast({ variant: 'destructive', title: "No text to translate", description: `Please enter text in the ${sourceLang.toUpperCase()} field first.`});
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

  const handleGenerateContent = async (lang: string) => {
    startTransition(async () => {
        const title = form.getValues(`title.${lang}`);
        if (!title) {
            toast({ variant: 'destructive', title: 'Title is Missing', description: `Please provide a title for ${lang.toUpperCase()} before generating content.`});
            return;
        }
        const result = await callAI('generate-description', { title, contentType: 'Blog Post' });
        if (result && result.description) {
            form.setValue(`content.${lang}`, result.description);
            toast({ title: 'Success', description: `Content for ${lang.toUpperCase()} generated.` });
        }
    });
  };

  const handleGenerateMetaTags = async (lang: string) => {
    startTransition(async () => {
        const content = form.getValues(`content.${lang}`);
        const title = form.getValues(`title.${lang}`);
        if (!content || !title) {
            toast({ variant: 'destructive', title: 'Content is Missing', description: `Please write content and a title for ${lang.toUpperCase()} before generating meta tags.`});
            return;
        }
        const result = await callAI('generate-meta-tags', { content, title });
        if (result && result.metaTags) {
            form.setValue(`seo.metaTitle.${lang}`, result.metaTags.metaTitle);
            form.setValue(`seo.metaDescription.${lang}`, result.metaTags.metaDescription);
            form.setValue(`seo.keywords.${lang}`, result.metaTags.keywords);
            toast({ title: 'Success', description: `Meta tags for ${lang.toUpperCase()} generated.` });
        }
    });
  }

  return (
    <TooltipProvider>
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
        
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
                            name={`title.${lang.code}` as const}
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center justify-between">
                                        <FormLabel>Title ({lang.name})</FormLabel>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate('title', lang.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Translate this title to all other languages</p></TooltipContent>
                                        </Tooltip>
                                    </div>
                                <FormControl>
                                    <Input placeholder={`Post title in ${lang.name}`} {...field} value={field.value || ''} />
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
                                <FormLabel>Slug ({lang.name})</FormLabel>
                                <FormControl>
                                    <Input 
                                        placeholder={`my-awesome-post-in-${lang.name}`} 
                                        {...field} value={field.value || ''}
                                        onChange={(e) => {
                                            setIsSlugManuallyEdited(prev => ({...prev, [lang.code]: true}));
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
                            name={`content.${lang.code}` as const}
                            render={({ field }) => (
                                <FormItem>
                                <div className="flex items-center justify-between">
                                    <FormLabel>Content ({lang.name})</FormLabel>
                                    <div className="flex items-center gap-1">
                                         <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleGenerateContent(lang.code)} disabled={isPending}><Sparkles className="h-4 w-4" /></Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Generate content from title</p></TooltipContent>
                                        </Tooltip>
                                         <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleTranslate('content', lang.code)} disabled={isPending}><Languages className="h-4 w-4" /></Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Translate this content to all other languages</p></TooltipContent>
                                        </Tooltip>
                                    </div>
                                </div>
                                <FormControl>
                                    <MarkdownEditor 
                                        placeholder={`Write your post content in ${lang.name}`}
                                        value={field.value || ''}
                                        onChange={field.onChange}
                                        rows={10} 
                                    />
                                </FormControl>
                                <FormDescription>Markdown is supported.</FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </TabsContent>
            ))}
        </Tabs>
        
        <FormField
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
                <SingleImageSelector
                    label="Featured Image"
                    value={field.value || ''}
                    onChange={(url) => form.setValue('imageUrl', url, { shouldValidate: true })}
                />
            )}
        />

        <FormField
          control={form.control}
          name='author'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Author</FormLabel>
              <FormControl>
                <Input placeholder='Author name' {...field} value={field.value || ''}/>
              </FormControl>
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
                <FormLabel className="text-base">Publish Status</FormLabel>
                <FormDescription>
                  Make this post visible to the public. If unchecked, it will be a draft.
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

        <Card>
            <CardHeader>
                <CardTitle>SEO Details</CardTitle>
                <FormDescription>Fill in the SEO details for better search engine visibility.</FormDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <Tabs defaultValue={languages[0]?.code || 'en'} className="w-full">
                    <TabsList>
                        {languages.map(lang => (
                            <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
                        ))}
                    </TabsList>
                    {languages.map(lang => (
                        <TabsContent key={lang.code} value={lang.code} className="pt-4">
                            <div className="flex justify-end mb-2">
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button type="button" variant="outline" size="sm" onClick={() => handleGenerateMetaTags(lang.code)} disabled={isPending}>
                                            <Wand className="h-4 w-4 mr-2" /> Generate for {lang.code.toUpperCase()}
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent><p>Generate Meta Title, Description & Keywords from content</p></TooltipContent>
                                </Tooltip>
                            </div>
                            <div className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name={`seo.metaTitle.${lang.code}` as const}
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>SEO Title ({lang.name})</FormLabel>
                                        <FormControl>
                                            <Input placeholder="SEO title" {...field} value={field.value || ''}/>
                                        </FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name={`seo.metaDescription.${lang.code}` as const}
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Meta Description ({lang.name})</FormLabel>
                                        <FormControl>
                                            <Textarea placeholder="Meta description" {...field} value={field.value || ''} />
                                        </FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name={`seo.keywords.${lang.code}` as const}
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Keywords ({lang.name})</FormLabel>
                                        <FormControl>
                                            <Input placeholder="keyword1, keyword2, ..." {...field} value={field.value || ''}/>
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

        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Post'}</Button>
      </form>
    </Form>
    </TooltipProvider>
  );
}
