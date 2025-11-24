'use client';

import { useMemo, useEffect } from 'react';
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
import { Post, Language, LocalizedString } from '@/lib/definitions';
import { savePost } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
).optional();

const createRequiredLocalizedStringSchema = (locales: string[], defaultLocale: string) => z.object({
  ...locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {}),
  [defaultLocale]: z.string().min(1, `This field in ${defaultLocale.toUpperCase()} is required`),
});


const getFormSchema = (locales: string[], defaultLocale: string) => z.object({
  title: createRequiredLocalizedStringSchema(locales, defaultLocale),
  slug: z.string().min(1, 'Slug is required.'),
  content: createRequiredLocalizedStringSchema(locales, defaultLocale),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  isPublished: z.boolean().default(false),
  author: z.string().optional(),
  seo: z.object({
    metaTitle: createOptionalLocalizedStringSchema(locales),
    metaDescription: createOptionalLocalizedStringSchema(locales),
    keywords: createOptionalLocalizedStringSchema(locales),
  }).optional()
});


const getInitialValues = (post: Post | null | undefined, languages: Language[], defaultLocale: string): z.infer<ReturnType<typeof getFormSchema>> => {
  const locales = languages.map(l => l.code);
  const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});
    
    const getSafeLocalized = (source: any): LocalizedString => {
        const fallback = { ...emptyLocalized };
        if (typeof source === 'string') {
            return { ...fallback, [defaultLocale]: source };
        }
        if (source && typeof source === 'object') {
            const result = { ...fallback };
            for (const lang of locales) {
                if (source[lang]) {
                    result[lang] = source[lang];
                }
            }
            return result;
        }
        return fallback;
    };
    
    const values = post ? {
        title: getSafeLocalized(post.title),
        slug: post.slug,
        content: getSafeLocalized(post.content),
        imageUrl: post.imageUrl || '',
        isPublished: post.isPublished || false,
        author: post.author || '',
        seo: {
          metaTitle: getSafeLocalized(post.seo?.metaTitle),
          metaDescription: getSafeLocalized(post.seo?.metaDescription),
          keywords: getSafeLocalized(post.seo?.keywords),
        },
    } : {
        title: emptyLocalized,
        slug: '',
        content: emptyLocalized,
        imageUrl: '',
        isPublished: false,
        author: '',
        seo: { 
            metaTitle: emptyLocalized,
            metaDescription: emptyLocalized,
            keywords: emptyLocalized,
        }
    };
    console.log('[DEBUG] Calculated initial form values:', values);
    return values;
}


type PostFormProps = {
  post?: Post | null;
  languages: Language[];
  onFormSubmit: () => void;
};

export default function PostForm({ post, languages, onFormSubmit }: PostFormProps) {
  const defaultLocale = languages.find(l => l.code === 'en') ? 'en' : (languages[0]?.code || 'en');
  
  const formSchema = getFormSchema(languages.map(l => l.code), defaultLocale);
  type PostFormValues = z.infer<typeof formSchema>;

  const defaultValues = useMemo(() => getInitialValues(post, languages, defaultLocale), [post, languages, defaultLocale]);

  const form = useForm<PostFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues
  });
  
  useEffect(() => {
      form.reset(defaultValues);
  }, [defaultValues, form.reset]);

  console.log('[DEBUG] PostForm rendered. Post ID:', post?.id);

  const processSubmit = async (values: PostFormValues) => {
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
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
        <Tabs defaultValue={defaultLocale} className="w-full">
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
                      <Input placeholder={`Post title in ${lang.name}`} {...field} value={field.value || ''} />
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
          name='imageUrl'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Image URL</FormLabel>
              <FormControl>
                <Input type="url" placeholder='https://example.com/image.jpg' {...field} value={field.value || ''}/>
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
            <CardContent>
                <Tabs defaultValue={defaultLocale} className="w-full">
                    <TabsList>
                        {languages.map(lang => (
                            <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
                        ))}
                    </TabsList>
                    {languages.map(lang => (
                      <TabsContent key={lang.code} value={lang.code} className="space-y-4 pt-4">
                          <FormField
                              control={form.control}
                              name={`seo.metaTitle.${lang.code}`}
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

        <Button type="submit">Save Post</Button>
      </form>
    </Form>
  );
}
