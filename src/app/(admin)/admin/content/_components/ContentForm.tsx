
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { doc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Content as ContentType, TranslatableString } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";

const translatableStringSchema = z.record(z.string()).optional();

const contentFormSchema = z.object({
  id: z.string().optional(),
  type: z.string().min(2, "Content key/type is required.").regex(/^[a-z0-9-]+$/, "Key can only contain lowercase letters, numbers, and hyphens."),
  value: z.union([z.string().min(1, "Content value is required."), translatableStringSchema]),
});

type ContentFormValues = z.infer<typeof contentFormSchema>;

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
        // If it's just a string, assign it to the default language
        return { ...defaultObj, [defaultLanguage]: field };
    }
    return defaultObj;
}

type ContentFormProps = {
  content?: ContentType | null;
  languages: string[];
  defaultLanguage: string;
};

export default function ContentForm({ content: contentData, languages, defaultLanguage }: ContentFormProps) {
  const isEditing = !!contentData;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  // Determine if the content *should* be presented as translatable.
  // It's translatable if it's not a URL. New items are always translatable.
  const isContentTranslatable = !isEditing || typeof contentData.value !== 'string' || (!contentData.value.startsWith('http') && !contentData.value.startsWith('/'));

  const form = useForm<ContentFormValues>({
    resolver: zodResolver(contentFormSchema),
    defaultValues: {
      id: contentData?.id || undefined,
      type: contentData?.type || "",
      value: isContentTranslatable
        ? getTranslatableDefault(contentData?.value, languages, defaultLanguage)
        : (contentData?.value || ""),
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: ContentFormValues) {
    try {
      const { id, ...data } = values;

      const processedValue = isTranslatable(data.value) ? { ...data.value } : data.value;
        if (isTranslatable(processedValue)) {
            const translatableValue = processedValue as Record<string, string>;
            languages.forEach(lang => {
                if (!translatableValue[lang] && lang !== defaultLanguage) {
                    translatableValue[lang] = translatableValue[defaultLanguage];
                }
            });
        }
      
      const docId = id || data.type;
      const contentRef = doc(firestore, "content", docId);
      setDocumentNonBlocking(contentRef, { ...data, value: processedValue }, { merge: true });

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

  return (
    <Form {...form}>
       <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {isEditing && contentData?.id && <input type="hidden" value={contentData.id} {...form.register("id")} />}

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
