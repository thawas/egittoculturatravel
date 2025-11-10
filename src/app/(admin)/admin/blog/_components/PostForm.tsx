
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import slugify from "slugify";

import { collection, doc, serverTimestamp } from "firebase/firestore";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

import type { Post, TranslatableString, SiteSettings } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";

const translatableStringSchema = z.record(z.string()).optional();

const postFormSchema = z.object({
  title: translatableStringSchema,
  slug: z.string().min(5, "Slug must be at least 5 characters.").regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  content: translatableStringSchema,
  author: translatableStringSchema,
  imageUrl: z.string().min(1, "Please enter a valid URL for the feature image."),
  isPublished: z.boolean().default(false),
  metaTitle: translatableStringSchema,
  metaDescription: translatableStringSchema,
  keywords: translatableStringSchema,
});


type PostFormValues = z.infer<typeof postFormSchema>;

function isTranslatable(value: any): value is TranslatableString {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getTranslatableDefault(field: string | TranslatableString | undefined, languages: string[], defaultLanguage: string): Record<string, string> {
    const defaultObj: Record<string, string> = {};
    languages.forEach(lang => defaultObj[lang] = '');

    if (isTranslatable(field)) {
        return { ...defaultObj, ...field };
    }
    if (typeof field === 'string') {
        return { ...defaultObj, [defaultLanguage]: field };
    }
    return defaultObj;
}

type PostFormProps = {
  postId?: string;
};

export default function PostForm({ postId }: PostFormProps) {
  const firestore = useFirestore();
  const isEditing = !!postId;

  const postRef = useMemoFirebase(() => postId ? doc(firestore, 'posts', postId) : null, [firestore, postId]);
  const { data: post, isLoading: isPostLoading } = useDoc<Post>(postRef);

  const settingsRef = useMemoFirebase(() => doc(firestore, 'localization', 'site'), [firestore]);
  const { data: settings, isLoading: areSettingsLoading } = useDoc<LocalizationSettings>(settingsRef);
  
  const languages = settings?.languages || ['en'];
  const defaultLanguage = settings?.defaultLanguage || 'en';


  const { toast } = useToast();
  const router = useRouter();


  const form = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: useMemo(() => {
        const defaultAuthor = getTranslatableDefault('Admin', languages, defaultLanguage);
        if (!post) return { author: defaultAuthor, isPublished: false };
        return {
          title: getTranslatableDefault(post.title, languages, defaultLanguage),
          slug: post.slug || "",
          content: getTranslatableDefault(post.content, languages, defaultLanguage),
          author: getTranslatableDefault(post.author, languages, defaultLanguage),
          imageUrl: post.imageUrl || "",
          isPublished: post.isPublished ?? false,
          metaTitle: getTranslatableDefault(post.metaTitle, languages, defaultLanguage),
          metaDescription: getTranslatableDefault(post.metaDescription, languages, defaultLanguage),
          keywords: getTranslatableDefault(post.keywords, languages, defaultLanguage),
        }
    }, [post, languages, defaultLanguage])
  });

  useEffect(() => {
      if(post) {
        form.reset({
            title: getTranslatableDefault(post.title, languages, defaultLanguage),
            slug: post.slug || "",
            content: getTranslatableDefault(post.content, languages, defaultLanguage),
            author: getTranslatableDefault(post.author, languages, defaultLanguage),
            imageUrl: post.imageUrl || "",
            isPublished: post.isPublished ?? false,
            metaTitle: getTranslatableDefault(post.metaTitle, languages, defaultLanguage),
            metaDescription: getTranslatableDefault(post.metaDescription, languages, defaultLanguage),
            keywords: getTranslatableDefault(post.keywords, languages, defaultLanguage),
        });
      }
  }, [post, form, languages, defaultLanguage]);


  const { isSubmitting } = form.formState;

  const titleEnValue = form.watch(`title.${defaultLanguage}`);

  useEffect(() => {
    if (!isEditing && titleEnValue) {
      const slug = slugify(titleEnValue, { lower: true, strict: true });
      form.setValue("slug", slug);
      form.setValue("imageUrl", `/images/blog-${slug}.jpg`);
    }
  }, [titleEnValue, isEditing, form, defaultLanguage]);
  
  async function onSubmit(values: PostFormValues) {
    const { ...data } = values;

     const processedData = { ...data };
    Object.keys(processedData).forEach(keyStr => {
        const key = keyStr as keyof typeof processedData;
        const value = processedData[key];
        if (isTranslatable(value)) {
            const translatableValue = value as Record<string, string>;
            for (const lang in translatableValue) {
                if (translatableValue[lang] === '' && lang !== defaultLanguage) {
                   translatableValue[lang] = translatableValue[defaultLanguage];
                }
            }
        }
    });

    const postData = {
        ...processedData,
        publishedAt: serverTimestamp(),
    };

    if (isEditing && postId) {
      const postRef = doc(firestore, "posts", postId);
      setDocumentNonBlocking(postRef, postData, { merge: true });
    } else {
      addDocumentNonBlocking(collection(firestore, "posts"), postData);
    }

    toast({
      title: "Success!",
      description: `Post successfully ${isEditing ? 'updated' : 'created'}!`,
    });

    router.push("/admin/blog");
    router.refresh();
  }

  if (isPostLoading || areSettingsLoading) {
    return <div className="flex items-center justify-center h-48"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (isEditing && !post) {
      return <p>Post not found.</p>
  }


  return (
    <Form {...form}>
       <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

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
                
                <Tabs defaultValue={defaultLanguage} className="w-full">
                     <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${languages.length}, 1fr)`}}>
                        {languages.map(lang => (
                            <TabsTrigger key={lang} value={lang}>{lang.toUpperCase()}</TabsTrigger>
                        ))}
                    </TabsList>
                    {languages.map(lang => (
                        <TabsContent key={lang} value={lang} className="space-y-6 pt-4">
                            <FormField control={form.control} name={`title.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Title ({lang.toUpperCase()})</FormLabel><FormControl><Input {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name={`content.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Content ({lang.toUpperCase()})</FormLabel><FormControl><Textarea {...field} className="min-h-[300px]" dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name={`author.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Author ({lang.toUpperCase()})</FormLabel><FormControl><Input {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
                            )}/>
                        </TabsContent>
                    ))}
                </Tabs>
                
                 <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Feature Image URL</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="/images/blog-placeholder.jpg" />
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
                <Tabs defaultValue={defaultLanguage} className="w-full">
                     <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${languages.length}, 1fr)`}}>
                        {languages.map(lang => (
                            <TabsTrigger key={lang} value={lang}>{lang.toUpperCase()}</TabsTrigger>
                        ))}
                    </TabsList>
                    {languages.map(lang => (
                        <TabsContent key={lang} value={lang} className="space-y-6 pt-4">
                            <FormField control={form.control} name={`metaTitle.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Meta Title ({lang.toUpperCase()})</FormLabel><FormControl><Input {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormDescription>Appears in the browser tab and search results. Aim for 50-60 characters.</FormDescription><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name={`metaDescription.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Meta Description ({lang.toUpperCase()})</FormLabel><FormControl><Textarea {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormDescription>A brief summary for search results. Aim for 150-160 characters.</FormDescription><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name={`keywords.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Keywords ({lang.toUpperCase()})</FormLabel><FormControl><Input {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormDescription>Comma-separated keywords.</FormDescription><FormMessage /></FormItem>
                            )}/>
                        </TabsContent>
                    ))}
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
