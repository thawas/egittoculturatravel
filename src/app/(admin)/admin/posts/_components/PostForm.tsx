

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
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .substring(0, 75);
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
  }, [watchedTitles, isSlugManuallyEdited, form]);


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

  return (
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
                                <FormLabel>Title ({lang.name})</FormLabel>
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
                                <FormLabel>Content ({lang.name})</FormLabel>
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
  );
}

    