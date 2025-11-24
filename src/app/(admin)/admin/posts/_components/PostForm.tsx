
'use client';

import { useTransition, useMemo, useEffect } from 'react';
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
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const formSchema = z.object({
  title: z.string().min(1, 'This field is required'),
  slug: z.string().min(1, 'Slug is required.'),
  content: z.string().min(1, 'This field is required'),
  featuredImage: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  isPublished: z.boolean().default(false),
  author: z.string().optional(),
  seo: z.object({
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    keywords: z.string().optional(),
  }).optional()
});

type PostFormProps = {
  post?: Post | null;
  languages: Language[];
  onFormSubmit: () => void;
};

type PostFormValues = z.infer<typeof formSchema>;

export default function PostForm({ post, languages, onFormSubmit }: PostFormProps) {
  const [isPending, startTransition] = useTransition();

  const defaultValues = useMemo(() => {
    return post ? {
        title: post.title || '',
        slug: post.slug,
        content: post.content || '',
        featuredImage: post.featuredImage || '',
        isPublished: post.isPublished || false,
        author: post.author || '',
        seo: post.seo ? {
          metaTitle: post.seo.metaTitle || '',
          metaDescription: post.seo.metaDescription || '',
          keywords: post.seo.keywords || '',
        } : { metaTitle: '', metaDescription: '', keywords: '' },
    } : {
        title: '',
        slug: '',
        content: '',
        featuredImage: '',
        isPublished: false,
        author: '',
        seo: { metaTitle: '', metaDescription: '', keywords: '' }
    };
  }, [post]);

  const form = useForm<PostFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

   useEffect(() => {
    form.reset(defaultValues);
  }, [post, defaultValues, form]);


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
        <FormField
            control={form.control}
            name='title'
            render={({ field }) => (
                <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                    <Input placeholder='Post title' {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name='content'
            render={({ field }) => (
                <FormItem>
                <FormLabel>Content</FormLabel>
                <FormControl>
                    <Textarea placeholder='Write your post content here' {...field} rows={10} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        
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
            <CardContent className="space-y-4 pt-4">
                <FormField
                    control={form.control}
                    name='seo.metaTitle'
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>SEO Title</FormLabel>
                        <FormControl>
                            <Input placeholder='SEO title' {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name='seo.metaDescription'
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Meta Description</FormLabel>
                        <FormControl>
                            <Textarea placeholder='Meta description' {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name='seo.keywords'
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Keywords</FormLabel>
                        <FormControl>
                            <Input placeholder='keyword1, keyword2, ...' {...field} value={field.value || ''} />
                        </FormControl>
                        <FormDescription>
                            Comma-separated keywords.
                        </FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </CardContent>
        </Card>

        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Post'}</Button>
      </form>
    </Form>
  );
}
