
'use client';

import { useTransition } from 'react';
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
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Post } from '@/lib/definitions';
import { i18n } from '@/i18n-config';
import { savePost } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const localizedStringSchema = z.string().min(1, 'This field is required');

const formSchema = z.object({
  title: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: localizedStringSchema }), {})),
  slug: z.string().min(1, 'Slug is required.'),
  content: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: localizedStringSchema }), {})),
  featuredImage: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

type PostFormValues = z.infer<typeof formSchema>;

type PostFormProps = {
  post?: Post | null;
  onFormSubmit: () => void;
};

export default function PostForm({ post, onFormSubmit }: PostFormProps) {
  const [isPending, startTransition] = useTransition();
  
  const emptyLocalized = i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

  const defaultValues: PostFormValues = post ? {
    title: post.title || emptyLocalized,
    slug: post.slug,
    content: post.content || emptyLocalized,
    featuredImage: post.featuredImage || '',
  } : {
    title: emptyLocalized,
    slug: '',
    content: emptyLocalized,
    featuredImage: '',
  };

  const form = useForm<PostFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const processSubmit = (values: PostFormValues) => {
    startTransition(async () => {
        const formData = new FormData();
        Object.entries(values.title).forEach(([lang, value]) => formData.append(`title.${lang}`, value || ''));
        Object.entries(values.content).forEach(([lang, value]) => formData.append(`content.${lang}`, value || ''));
        formData.append('slug', values.slug);
        formData.append('featuredImage', values.featuredImage || '');
        
        try {
            await savePost(formData, post?.id);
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
                description: `Failed to save post.`,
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
                      <Input placeholder={`Post title in ${lang}`} {...field} />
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
                      <Textarea placeholder={`Write your post content here in ${lang}`} {...field} rows={10} />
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
        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Post'}</Button>
      </form>
    </Form>
  );
}
