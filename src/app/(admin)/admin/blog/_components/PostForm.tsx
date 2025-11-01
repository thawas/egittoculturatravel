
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

import type { Post, TranslatableString } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";

const translatableStringSchema = z.object({
  en: z.string().min(1, "English value is required."),
  ar: z.string().optional(),
  it: z.string().optional(),
});

const postFormSchema = z.object({
  id: z.string().optional(),
  title: translatableStringSchema,
  slug: z.string().min(5, "Slug must be at least 5 characters.").regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  content: translatableStringSchema,
  author: translatableStringSchema,
  imageUrl: z.string().url("Please enter a valid URL for the feature image."),
  isPublished: z.boolean().default(false),
  metaTitle: translatableStringSchema.optional(),
  metaDescription: translatableStringSchema.optional(),
  keywords: translatableStringSchema.optional(),
});


type PostFormValues = z.infer<typeof postFormSchema>;

function isTranslatable(value: any): value is TranslatableString {
    return typeof value === 'object' && value !== null && ('en' in value || 'ar' in value || 'it' in value);
}

function getTranslatableDefault(field: string | TranslatableString | undefined): TranslatableString {
    if (isTranslatable(field)) {
        return { en: field.en || '', ar: field.ar || '', it: field.it || '' };
    }
    return { en: typeof field === 'string' ? field : '', ar: '', it: '' };
}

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
      title: getTranslatableDefault(post?.title),
      slug: post?.slug || "",
      content: getTranslatableDefault(post?.content),
      author: getTranslatableDefault(post?.author || 'Admin'),
      imageUrl: post?.imageUrl || "",
      isPublished: post?.isPublished ?? false,
      metaTitle: getTranslatableDefault(post?.metaTitle),
      metaDescription: getTranslatableDefault(post?.metaDescription),
      keywords: getTranslatableDefault(post?.keywords),
    },
  });

  const { isSubmitting } = form.formState;

  const titleEnValue = form.watch("title.en");
  useEffect(() => {
    if (!isEditing && titleEnValue) {
      const slug = slugify(titleEnValue, { lower: true, strict: true });
      form.setValue("slug", slug);
      form.setValue("imageUrl", `https://picsum.photos/seed/${slug}/1200/800`);
    }
  }, [titleEnValue, isEditing, form]);
  
  async function onSubmit(values: PostFormValues) {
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
                    name="slug"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Slug</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g., my-amazing-trip-to-egypt" />
                            </FormControl>
                            <FormDescription>This is the URL-friendly version of the title. It is not translatable.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                
                <Tabs defaultValue="en" className="w-full">
                     <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="en">English</TabsTrigger>
                        <TabsTrigger value="ar">Arabic</TabsTrigger>
                        <TabsTrigger value="it">Italian</TabsTrigger>
                    </TabsList>
                    <TabsContent value="en" className="space-y-6 pt-4">
                         <FormField control={form.control} name="title.en" render={({ field }) => (
                            <FormItem><FormLabel>Title (EN)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                         <FormField control={form.control} name="content.en" render={({ field }) => (
                            <FormItem><FormLabel>Content (EN)</FormLabel><FormControl><Textarea {...field} className="min-h-[300px]" /></FormControl><FormMessage /></FormItem>
                        )}/>
                         <FormField control={form.control} name="author.en" render={({ field }) => (
                            <FormItem><FormLabel>Author (EN)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                    <TabsContent value="ar" className="space-y-6 pt-4">
                         <FormField control={form.control} name="title.ar" render={({ field }) => (
                            <FormItem><FormLabel>Title (AR)</FormLabel><FormControl><Input {...field} dir="rtl" /></FormControl><FormMessage /></FormItem>
                        )}/>
                         <FormField control={form.control} name="content.ar" render={({ field }) => (
                            <FormItem><FormLabel>Content (AR)</FormLabel><FormControl><Textarea {...field} className="min-h-[300px]" dir="rtl" /></FormControl><FormMessage /></FormItem>
                        )}/>
                          <FormField control={form.control} name="author.ar" render={({ field }) => (
                            <FormItem><FormLabel>Author (AR)</FormLabel><FormControl><Input {...field} dir="rtl"/></FormControl><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                    <TabsContent value="it" className="space-y-6 pt-4">
                         <FormField control={form.control} name="title.it" render={({ field }) => (
                            <FormItem><FormLabel>Title (IT)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                         <FormField control={form.control} name="content.it" render={({ field }) => (
                            <FormItem><FormLabel>Content (IT)</FormLabel><FormControl><Textarea {...field} className="min-h-[300px]" /></FormControl><FormMessage /></FormItem>
                        )}/>
                          <FormField control={form.control} name="author.it" render={({ field }) => (
                            <FormItem><FormLabel>Author (IT)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                </Tabs>
                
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
                <Tabs defaultValue="en" className="w-full">
                     <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="en">English</TabsTrigger>
                        <TabsTrigger value="ar">Arabic</TabsTrigger>
                        <TabsTrigger value="it">Italian</TabsTrigger>
                    </TabsList>
                    <TabsContent value="en" className="space-y-6 pt-4">
                        <FormField control={form.control} name="metaTitle.en" render={({ field }) => (
                            <FormItem><FormLabel>Meta Title (EN)</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Appears in the browser tab and search results. Aim for 50-60 characters.</FormDescription><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="metaDescription.en" render={({ field }) => (
                            <FormItem><FormLabel>Meta Description (EN)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormDescription>A brief summary for search results. Aim for 150-160 characters.</FormDescription><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="keywords.en" render={({ field }) => (
                            <FormItem><FormLabel>Keywords (EN)</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Comma-separated keywords.</FormDescription><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                    <TabsContent value="ar" className="space-y-6 pt-4">
                        <FormField control={form.control} name="metaTitle.ar" render={({ field }) => (
                            <FormItem><FormLabel>Meta Title (AR)</FormLabel><FormControl><Input {...field} dir="rtl" /></FormControl><FormDescription>Appears in the browser tab and search results. Aim for 50-60 characters.</FormDescription><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="metaDescription.ar" render={({ field }) => (
                            <FormItem><FormLabel>Meta Description (AR)</FormLabel><FormControl><Textarea {...field} dir="rtl" /></FormControl><FormDescription>A brief summary for search results. Aim for 150-160 characters.</FormDescription><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="keywords.ar" render={({ field }) => (
                            <FormItem><FormLabel>Keywords (AR)</FormLabel><FormControl><Input {...field} dir="rtl" /></FormControl><FormDescription>Comma-separated keywords.</FormDescription><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                    <TabsContent value="it" className="space-y-6 pt-4">
                        <FormField control={form.control} name="metaTitle.it" render={({ field }) => (
                            <FormItem><FormLabel>Meta Title (IT)</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Appears in the browser tab and search results. Aim for 50-60 characters.</FormDescription><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="metaDescription.it" render={({ field }) => (
                            <FormItem><FormLabel>Meta Description (IT)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormDescription>A brief summary for search results. Aim for 150-160 characters.</FormDescription><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="keywords.it" render={({ field }) => (
                            <FormItem><FormLabel>Keywords (IT)</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Comma-separated keywords.</FormDescription><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                </Tabs>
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
