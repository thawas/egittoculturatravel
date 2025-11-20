
'use client';

import { useTransition } from 'react';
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
import { Post } from '@/lib/definitions';
import { i18n } from '@/i18n-config';
import { savePost } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const localizedStringSchema = z.string().min(1, 'This field is required');
const optionalLocalizedStringSchema = z.string().optional();

const createLocalizedStringSchema = (optional = false) => z.object(
  i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: optional ? optionalLocalizedStringSchema : localizedStringSchema }), {})
);

const formSchema = z.object({
  title: createLocalizedStringSchema(),
  slug: z.string().min(1, 'Slug is required.'),
  content: createLocalizedStringSchema(),
  featuredImage: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  isPublished: z.boolean().default(false),
  seo: z.object({
    title: createLocalizedStringSchema(true),
    metaDescription: createLocalizedStringSchema(true),
    keywords: createLocalizedStringSchema(true),
  }).optional()
});

type PostFormValues = z.infer<typeof formSchema>;

type PostFormProps = {
  post?: Post | null;
  onFormSubmit: () => void;
};

export default function PostForm({ post, onFormSubmit }: PostFormProps) {
  const [isPending, startTransition] = useTransition();
  
  const emptyLocalized = i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});
  const defaultSeo = { title: emptyLocalized, metaDescription: emptyLocalized, keywords: emptyLocalized };

  const defaultValues: PostFormValues = post ? {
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
        <Tabs defaultValue={i18n.defaultLocale} className="w-full">
          <TabsList>
            {i18n.locales.map(lang => (
              <TabsTrigger key={lang} value={lang}>{lang.toUpperCase()}</TabsTrigger>
            ))}
          </TabsList>
          {i18n.locales.map(lang => (
            <TabsContent key={lang} value={lang} className="space-y-4 pt-4">
              <FormField
                control={form.control}
                name={`title.${lang}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title ({lang.toUpperCase()})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Post title in ${lang}`} {...field} value={field.value || ''}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`content.${lang}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content ({lang.toUpperCase()})</FormLabel>
                    <FormControl>
                      <Textarea placeholder={`Write your post content here in ${lang}`} {...field} rows={10} value={field.value || ''} />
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
                <Input placeholder='my-awesome-post' {...field} />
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
                <Tabs defaultValue={i18n.defaultLocale} className="w-full">
                    <TabsList>
                        {i18n.locales.map(lang => (
                            <TabsTrigger key={lang} value={lang}>{lang.toUpperCase()}</TabsTrigger>
                        ))}
                    </TabsList>
                    {i18n.locales.map(lang => (
                        <TabsContent key={lang} value={lang} className="space-y-4 pt-4">
                            <FormField
                                control={form.control}
                                name={`seo.title.${lang}`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>SEO Title ({lang.toUpperCase()})</FormLabel>
                                    <FormControl>
                                        <Input placeholder={`SEO title in ${lang}`} {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`seo.metaDescription.${lang}`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Meta Description ({lang.toUpperCase()})</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder={`Meta description in ${lang}`} {...field} value={field.value || ''} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`seo.keywords.${lang}`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Keywords ({lang.toUpperCase()})</FormLabel>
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
