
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


const createLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const createRequiredLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().min(1, 'This field is required') }), {})
);


const getFormSchema = (locales: string[]) => z.object({
  title: createRequiredLocalizedStringSchema(locales),
  slug: createRequiredLocalizedStringSchema(locales),
  content: createRequiredLocalizedStringSchema(locales),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  isPublished: z.boolean().default(false),
  author: z.string().optional(),
  metaTitle: createLocalizedStringSchema(locales).optional(),
  metaDescription: createLocalizedStringSchema(locales).optional(),
  keywords: createLocalizedStringSchema(locales).optional(),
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
        .replace(/\s+/g, '-') // Replace spaces with -
        .replace(/[^\w\-]+/g, '') // Remove all non-word chars
        .replace(/\-\-+/g, '-') // Replace multiple - with single -
        .substring(0, 75); // Truncate to 75 chars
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
        metaTitle: post?.seo?.metaTitle || emptyLocalized,
        metaDescription: post?.seo?.metaDescription || emptyLocalized,
        keywords: post?.seo?.keywords || emptyLocalized,
    };
}


export default function PostForm({ post, onFormSubmit, languages }: PostFormProps) {
  const [isPending, startTransition] = useTransition();
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(!!post);
  
  const locales = languages.map(l => l.code);
  const formSchema = getFormSchema(locales);
  type PostFormValues = z.infer<typeof formSchema>;

  const form = useForm<PostFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getInitialValues(post, locales)
  });

  useEffect(() => {
      form.reset(getInitialValues(post, locales));
      setIsSlugManuallyEdited(!!post);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post, form.reset]);
  
  const watchedTitle = form.watch('title.en');
  useEffect(() => {
      if (!isSlugManuallyEdited && watchedTitle && !post) {
          const newSlug = slugify(watchedTitle);
          form.setValue('slug.en', newSlug, { shouldValidate: true });
      }
  }, [watchedTitle, isSlugManuallyEdited, form, post]);

  const processSubmit = async (values: PostFormValues) => {
      startTransition(async () => {
        try {
            const dataToSave = {
                title: values.title,
                slug: values.slug,
                content: values.content,
                imageUrl: values.imageUrl,
                isPublished: values.isPublished,
                author: values.author,
                seo: {
                    metaTitle: values.metaTitle,
                    metaDescription: values.metaDescription,
                    keywords: values.keywords,
                }
            };
            await savePostClient(dataToSave, post?.id);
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
                 <TabsContent key={lang.code} value={lang.code} className="pt-4 space-y-4">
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
                        name={`content.${lang.code}` as const}
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Content ({lang.name})</FormLabel>
                            <FormControl>
                                <Textarea placeholder={`Write your post content in ${lang.name}`} {...field} rows={10} value={field.value || ''} />
                            </FormControl>
                            <FormDescription>Markdown is supported.</FormDescription>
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
                                    placeholder={`my-awesome-post-${lang.code}`} 
                                    {...field}
                                    value={field.value || ''}
                                    onChange={(e) => {
                                        setIsSlugManuallyEdited(true);
                                        field.onChange(e);
                                    }}
                                />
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
          name='imageUrl'
          render={({ field }) => (
             <FormItem>
                <FormLabel>Featured Image URL</FormLabel>
                <FormControl>
                    <Input placeholder="https://example.com/image.jpg" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='author'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Author</FormLabel>
              <FormControl>
                <Input placeholder='Author name' {...field} value={field.value || ''} />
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
                        <TabsContent key={lang.code} value={lang.code} className="pt-4 space-y-4">
                            <FormField
                                control={form.control}
                                name={`metaTitle.${lang.code}` as const}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>SEO Title ({lang.name})</FormLabel>
                                    <FormControl>
                                        <Input placeholder="SEO title" {...field} value={field.value || ''} />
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
                                    <FormLabel>Meta Description ({lang.name})</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Meta description" {...field} value={field.value || ''}/>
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
                                    <FormLabel>Keywords ({lang.name})</FormLabel>
                                    <FormControl>
                                        <Input placeholder="keyword1, keyword2, ..." {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormDescription>
                                        Comma-separated keywords.
                                    </FormDescription>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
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
