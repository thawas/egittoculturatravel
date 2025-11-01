
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import slugify from "slugify";

import { collection, doc, serverTimestamp } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

import type { Post } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Loader2 } from "lucide-react";

const postFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(5, "Title must be at least 5 characters."),
  slug: z.string().min(5, "Slug must be at least 5 characters.").regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  content: z.string().min(20, "Content must be at least 20 characters."),
  author: z.string().min(2, "Author name is required."),
  imageUrl: z.string().url("Please enter a valid URL for the feature image."),
  isPublished: z.boolean().default(false),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  keywords: z.string().optional(),
});


type PostFormValues = z.infer<typeof postFormSchema>;

type PostFormProps = {
  post?: Post | null;
};

export default function PostForm({ post }: PostFormProps) {
  const isEditing = !!post;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      id: post?.id || undefined,
      title: post?.title || "",
      slug: post?.slug || "",
      content: post?.content || "",
      author: post?.author || "Admin",
      imageUrl: post?.imageUrl || "",
      isPublished: post?.isPublished ?? false,
      metaTitle: post?.metaTitle || "",
      metaDescription: post?.metaDescription || "",
      keywords: post?.keywords || "",
    },
  });

  const { isSubmitting } = form.formState;

  const titleValue = form.watch("title");
  useEffect(() => {
    if (!isEditing && titleValue) {
      const slug = slugify(titleValue, { lower: true, strict: true });
      form.setValue("slug", slug);
      form.setValue("imageUrl", `https://picsum.photos/seed/${slug}/1200/800`);
    }
  }, [titleValue, isEditing, form]);
  
  async function onSubmit(values: PostFormValues) {
    try {
      const { id, ...data } = values;
      const postData = {
          ...data,
          publishedAt: serverTimestamp(),
      };

      if (id) {
        const postRef = doc(firestore, "posts", id);
        setDocumentNonBlocking(postRef, postData, { merge: true });
      } else {
        addDocumentNonBlocking(collection(firestore, "posts"), postData);
      }

      toast({
        title: "Success!",
        description: `Post successfully ${id ? 'updated' : 'created'}!`,
      });

      router.push("/admin/blog");
      router.refresh();

    } catch (e: any) {
        toast({
            variant: "destructive",
            title: "Error",
            description: e.message || "An unexpected error occurred."
        });
    }
  }


  return (
    <Form {...form}>
       <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {isEditing && post?.id && <input type="hidden" value={post.id} {...form.register("id")} />}

        <Card>
            <CardHeader>
                <CardTitle>Post Details</CardTitle>
                <CardDescription>Fill in the main details for this blog post.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
                 <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g., My Amazing Trip to Egypt" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="slug"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Slug</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g., my-amazing-trip-to-egypt" />
                            </FormControl>
                            <FormDescription>This is the URL-friendly version of the title.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                 <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Content (Markdown supported)</FormLabel>
                            <FormControl>
                                <Textarea {...field} placeholder="Write your blog post here..." className="min-h-[300px]" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="author"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Author</FormLabel>
                                <FormControl>
                                    <Input {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                     <FormField
                        control={form.control}
                        name="imageUrl"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Feature Image URL</FormLabel>
                                <FormControl>
                                    <Input {...field} placeholder="https://example.com/image.jpg" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>
                 <FormField
                    control={form.control}
                    name="isPublished"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                    Publish Post
                                </FormLabel>
                                <FormDescription>
                                   Make this post visible to the public.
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
            </CardContent>
        </Card>

        <Card>
             <CardHeader>
                <CardTitle>SEO Details</CardTitle>
                <CardDescription>Improve search engine visibility for this post.</CardDescription>
            </CardHeader>
             <CardContent className="grid gap-6">
                <FormField
                    control={form.control}
                    name="metaTitle"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Meta Title</FormLabel>
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                            <FormDescription>Appears in the browser tab and search results. Aim for 50-60 characters.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="metaDescription"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Meta Description</FormLabel>
                            <FormControl>
                                <Textarea {...field} />
                            </FormControl>
                             <FormDescription>A brief summary for search results. Aim for 150-160 characters.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="keywords"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Keywords</FormLabel>
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                            <FormDescription>Comma-separated keywords relevant to the post.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
            </CardContent>
        </Card>

        <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : (
                isEditing ? "Update Post" : "Create Post"
              )}
            </Button>
        </div>
      </form>
    </Form>
  );
}
