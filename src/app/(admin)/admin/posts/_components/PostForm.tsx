
'use client';

import { useTransition, useState, useEffect } from 'react';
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
import { savePost } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const createLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().min(1, 'This field is required') }), {})
);

const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const getFormSchema = (locales: string[]) => z.object({
  title: createLocalizedStringSchema(locales),
  slug: z.string().min(1, 'Slug is required.'),
  content: createLocalizedStringSchema(locales),
  featuredImage: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  isPublished: z.boolean().default(false),
  seo: z.object({
    title: createOptionalLocalizedStringSchema(locales),
    metaDescription: createOptionalLocalizedStringSchema(locales),
    keywords: createOptionalLocalizedStringSchema(locales),
  }).optional()
});


type PostFormProps = {
  post?: Post | null;
  languages: Language[];
  onFormSubmit: () => void;
};

export default function PostForm({ post, languages, onFormSubmit }: PostFormProps) {
  const [isPending, startTransition] = useTransition();

  const locales = languages.map(l => l.code);
  const formSchema = getFormSchema(locales);
  type PostFormValues = z.infer<typeof formSchema>;

  const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});
  const defaultSeo = { title: emptyLocalized, metaDescription: emptyLocalized, keywords: emptyLocalized };

  const defaultValues: Partial<PostFormValues> = post ? {
    title: post.title || emptyLocalized,
    slug: post.slug,
    content: post.content || emptyLocalized,
    featuredImage: post.featuredImage || '',
    isPublished: post.isPublished || false,
    seo: post.seo || defaultSeo,
  } : {
    title: emptyLocalized,
    slug: '',
    content: emptyLocalized,
    featuredImage: '',
    isPublished: false,
    seo: defaultSeo
  };

  const form = useForm<PostFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

   useEffect(() => {
    const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});
    const defaultSeo = { title: emptyLocalized, metaDescription: emptyLocalized, keywords: emptyLocalized };
    const values: Partial<PostFormValues> = post ? {
        title: post.title || emptyLocalized,
        slug: post.slug,
        content: post.content || emptyLocalized,
        featuredImage: post.featuredImage || '',
        isPublished: post.isPublished || false,
        seo: post.seo || defaultSeo,
    } : {
        title: emptyLocalized,
        slug: '',
        content: emptyLocalized,
        featuredImage: '',
        isPublished: false,
        seo: defaultSeo
    };
    form.reset(values as PostFormValues);
  }, [post, form.reset, locales]);


  const processSubmit = (values: PostFormValues) => {
    startTransition(async () => {
        try {
            await savePost(values, post?.id);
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
                name={`title.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title ({lang.name})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Post title in ${lang.name}`} {...field} value={field.value || ''}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`content.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content ({lang.name})</FormLabel>
                    <FormControl>
                      <Textarea placeholder={`Write your post content here in ${lang.name}`} {...field} rows={10} value={field.value || ''} />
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
          name='slug'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Slug</FormLabel>
              <FormControl>
                <Input placeholder='my-awesome-post' {...field} disabled={!!post} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='featuredImage'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Featured Image URL</FormLabel>
              <FormControl>
                <Input type="url" placeholder='https://example.com/image.jpg' {...field} />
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
            <CardContent>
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
                                name={`seo.title.${lang.code}`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>SEO Title ({lang.name})</FormLabel>
                                    <FormControl>
                                        <Input placeholder={`SEO title in ${lang.name}`} {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`seo.metaDescription.${lang.code}`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Meta Description ({lang.name})</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder={`Meta description in ${lang.name}`} {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`seo.keywords.${lang.code}`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Keywords ({lang.name})</FormLabel>
                                    <FormControl>
                                        <Input placeholder={`keyword1, keyword2, ...`} {...field} value={field.value || ''} />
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
