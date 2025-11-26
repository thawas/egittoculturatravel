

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


const formSchema = z.object({
  title: z.string().min(1, 'This field is required'),
  slug: z.string().min(1, 'Slug is required'),
  content: z.string().min(1, 'Content is required'),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  isPublished: z.boolean().default(false),
  author: z.string().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  keywords: z.string().optional(),
});


type PostFormProps = {
  post?: Post | null;
  onFormSubmit: () => void;
  languages: Language[]; // Keep for consistency, though not used for tabbing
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

const getInitialValues = (post: Post | null | undefined) => {
    return {
        title: post?.title || '',
        slug: post?.slug || '',
        content: post?.content || '',
        imageUrl: post?.imageUrl || '',
        isPublished: post?.isPublished || false,
        author: post?.author || '',
        metaTitle: post?.seo?.metaTitle || '',
        metaDescription: post?.seo?.metaDescription || '',
        keywords: post?.seo?.keywords || '',
    };
}


export default function PostForm({ post, onFormSubmit, languages }: PostFormProps) {
  const [isPending, startTransition] = useTransition();
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(!!post);
  
  type PostFormValues = z.infer<typeof formSchema>;

  const form = useForm<PostFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getInitialValues(post)
  });

  useEffect(() => {
      form.reset(getInitialValues(post));
      setIsSlugManuallyEdited(!!post);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post, form.reset]);
  
  const watchedTitle = form.watch('title');
  useEffect(() => {
      if (!isSlugManuallyEdited && watchedTitle && !post) {
          const newSlug = slugify(watchedTitle);
          form.setValue('slug', newSlug, { shouldValidate: true });
      }
  }, [watchedTitle, isSlugManuallyEdited, form, post]);

  const processSubmit = async (values: PostFormValues) => {
      startTransition(async () => {
        try {
            const dataToSave: Partial<Post> = {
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
            name='slug'
            render={({ field }) => (
                <FormItem>
                <FormLabel>Slug</FormLabel>
                <FormControl>
                    <Input 
                        placeholder='my-awesome-post' 
                        {...field}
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

        <FormField
            control={form.control}
            name='content'
            render={({ field }) => (
                <FormItem>
                <FormLabel>Content</FormLabel>
                <FormControl>
                    <Textarea placeholder='Write your post content' {...field} rows={10} />
                </FormControl>
                <FormDescription>Markdown is supported.</FormDescription>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <FormField
          control={form.control}
          name='imageUrl'
          render={({ field }) => (
             <FormItem>
                <FormLabel>Featured Image URL</FormLabel>
                <FormControl>
                    <Input placeholder="https://example.com/image.jpg" {...field} />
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
                <Input placeholder='Author name' {...field} />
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
                <FormField
                    control={form.control}
                    name='metaTitle'
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>SEO Title</FormLabel>
                        <FormControl>
                            <Input placeholder="SEO title" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name='metaDescription'
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Meta Description</FormLabel>
                        <FormControl>
                            <Textarea placeholder="Meta description" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name='keywords'
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Keywords</FormLabel>
                        <FormControl>
                            <Input placeholder="keyword1, keyword2, ..." {...field} />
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

    