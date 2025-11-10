
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { doc } from "firebase/firestore";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Content as ContentType, TranslatableString, LocalizationSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { getTranslatableDefault } from "@/lib/utils";
import { useEffect, useMemo } from "react";

const translatableStringSchema = z.record(z.string()).optional();

const contentFormSchema = z.object({
  type: z.string().min(2, "Content key/type is required.").regex(/^[a-z0-9-]+$/, "Key can only contain lowercase letters, numbers, and hyphens."),
  value: z.union([z.string().min(1, "Content value is required."), translatableStringSchema]),
});

type ContentFormValues = z.infer<typeof contentFormSchema>;

function isTranslatable(value: any): value is TranslatableString {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

type ContentFormProps = {
  contentId?: string;
};

export default function ContentForm({ contentId }: ContentFormProps) {
  const isEditing = !!contentId;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const contentRef = useMemoFirebase(() => contentId ? doc(firestore, 'content', contentId) : null, [firestore, contentId]);
  const { data: contentData, isLoading: isContentLoading } = useDoc<ContentType>(contentRef);

  const settingsRef = useMemoFirebase(() => doc(firestore, 'localization', 'site'), [firestore]);
  const { data: settings, isLoading: areSettingsLoading } = useDoc<LocalizationSettings>(settingsRef);
  
  const languages = useMemo(() => settings?.languages || ['en'], [settings]);
  const defaultLanguage = useMemo(() => settings?.defaultLanguage || 'en', [settings]);


  // Determine if the content *should* be presented as translatable.
  // It's translatable if it's not a URL. New items are always translatable.
  const isContentTranslatable = !isEditing || (contentData && typeof contentData.value !== 'string') || (contentData && !contentData.value.startsWith('http') && !contentData.value.startsWith('/'));

  const form = useForm<ContentFormValues>({
    resolver: zodResolver(contentFormSchema),
    defaultValues: {
      type: "",
      value: isContentTranslatable
        ? getTranslatableDefault(undefined, languages, defaultLanguage)
        : "",
    },
  });

  useEffect(() => {
    if (contentData && languages.length > 0) {
        form.reset({
            type: contentData.type,
            value: isContentTranslatable ? getTranslatableDefault(contentData.value, languages, defaultLanguage) : contentData.value || ""
        });
    }
  }, [contentData, languages, defaultLanguage, form, isContentTranslatable]);


  const { isSubmitting } = form.formState;

  async function onSubmit(values: ContentFormValues) {
    try {
      const { ...data } = values;

      const processedValue = isTranslatable(data.value) ? { ...data.value } : data.value;
        if (isTranslatable(processedValue)) {
            const translatableValue = processedValue as Record<string, string>;
            languages.forEach(lang => {
                if (!translatableValue[lang] && lang !== defaultLanguage) {
                    translatableValue[lang] = translatableValue[defaultLanguage];
                }
            });
        }
      
      const docId = contentId || data.type;
      const docRef = doc(firestore, "content", docId);
      setDocumentNonBlocking(docRef, { ...data, value: processedValue }, { merge: true });

      toast({
        title: "Success!",
        description: `Content successfully ${isEditing ? 'updated' : 'created'}!`,
      });

      router.push("/admin/content");
      router.refresh();

    } catch (e: any) {
        toast({
            variant: "destructive",
            title: "Error",
            description: e.message || "An unexpected error occurred."
        });
    }
  }

  if (isContentLoading || areSettingsLoading) {
    return <div className="flex items-center justify-center h-48"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (isEditing && !contentData) {
      return <p>Content not found.</p>
  }


  return (
    <Form {...form}>
       <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        
        <Card>
            <CardHeader>
                <CardTitle>Content Details</CardTitle>
                <CardDescription>
                    {isEditing 
                        ? `Editing the content for the key: "${contentData?.type}"` 
                        : "Create a new content block for your website."
                    }
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
                 <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Content Key (Identifier)</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g., about-us-mission" disabled={isEditing} />
                            </FormControl>
                            <FormDescription>A unique key to identify this content. Cannot be changed after creation.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                
                {isContentTranslatable ? (
                     <Tabs defaultValue={defaultLanguage} className="w-full">
                        <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${languages.length}, 1fr)`}}>
                           {languages.map(lang => (
                                <TabsTrigger key={lang} value={lang}>{lang.toUpperCase()}</TabsTrigger>
                           ))}
                        </TabsList>
                        {languages.map(lang => (
                            <TabsContent key={lang} value={lang}>
                                <FormField
                                    control={form.control}
                                    name={`value.${lang}`}
                                    render={({ field }) => (
                                        <FormItem className="pt-4">
                                            <FormLabel>Content Value ({lang.toUpperCase()})</FormLabel>
                                            <FormControl>
                                                <Textarea {...field} placeholder={`Enter text in ${lang}...`} className="min-h-[250px]" dir={lang === 'ar' ? 'rtl' : 'ltr'} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                            </TabsContent>
                        ))}
                    </Tabs>
                ) : (
                    <FormField
                        control={form.control}
                        name="value"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Content Value</FormLabel>
                                <FormControl>
                                    <Textarea {...field as any} placeholder="Enter the text or image URL here..." className="min-h-[250px]" />
                                </FormControl>
                                <FormDescription>The actual content to be displayed. Can be plain text, HTML, or an image URL.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                )}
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
                isEditing ? "Update Content" : "Create Content"
              )}
            </Button>
        </div>
      </form>
    </Form>
  );
}
