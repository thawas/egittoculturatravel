
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { collection, doc } from "firebase/firestore";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Testimonial, LocalizationSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { getTranslatableDefault } from "@/lib/utils";
import { useEffect, useMemo } from "react";

const translatableStringSchema = z.record(z.string()).optional();

const testimonialFormSchema = z.object({
  authorName: translatableStringSchema,
  quote: translatableStringSchema,
  isVisible: z.boolean().default(true),
});

type TestimonialFormValues = z.infer<typeof testimonialFormSchema>;

type TestimonialFormProps = {
  testimonialId?: string;
};

export default function TestimonialForm({ testimonialId }: TestimonialFormProps) {
  const isEditing = !!testimonialId;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const testimonialRef = useMemoFirebase(() => testimonialId ? doc(firestore, 'testimonials', testimonialId) : null, [firestore, testimonialId]);
  const { data: testimonial, isLoading: isTestimonialLoading } = useDoc<Testimonial>(testimonialRef);

  const settingsRef = useMemoFirebase(() => doc(firestore, 'localization', 'site'), [firestore]);
  const { data: settings, isLoading: areSettingsLoading } = useDoc<LocalizationSettings>(settingsRef);
  
  const languages = useMemo(() => settings?.languages || ['en'], [settings]);
  const defaultLanguage = useMemo(() => settings?.defaultLanguage || 'en', [settings]);


  const form = useForm<TestimonialFormValues>({
    resolver: zodResolver(testimonialFormSchema),
    defaultValues: {
      authorName: getTranslatableDefault(undefined, languages, defaultLanguage),
      quote: getTranslatableDefault(undefined, languages, defaultLanguage),
      isVisible: true,
    },
  });

  useEffect(() => {
    if (testimonial && languages.length > 0) {
        form.reset({
            authorName: getTranslatableDefault(testimonial.authorName, languages, defaultLanguage),
            quote: getTranslatableDefault(testimonial.quote, languages, defaultLanguage),
            isVisible: testimonial.isVisible ?? true,
        });
    }
  }, [testimonial, languages, defaultLanguage, form]);


  const { isSubmitting } = form.formState;

  async function onSubmit(values: TestimonialFormValues) {
    try {
      const { ...data } = values;

      const processedData: any = { ...data };
      Object.keys(processedData).forEach(keyStr => {
          const key = keyStr as keyof typeof processedData;
          const value = processedData[key];
          if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
              const translatableValue = value as Record<string, string>;
              for (const lang in translatableValue) {
                  if (translatableValue[lang] === '' && lang !== defaultLanguage) {
                     translatableValue[lang] = translatableValue[defaultLanguage];
                  }
              }
          }
      });
      
      if (isEditing && testimonialId) {
        const docRef = doc(firestore, "testimonials", testimonialId);
        setDocumentNonBlocking(docRef, processedData, { merge: true });
      } else {
        addDocumentNonBlocking(collection(firestore, "testimonials"), processedData);
      }

      toast({
        title: "Success!",
        description: `Testimonial successfully ${isEditing ? 'updated' : 'created'}!`,
      });

      router.push("/admin/testimonials");
      router.refresh();

    } catch (e: any) {
        toast({
            variant: "destructive",
            title: "Error",
            description: e.message || "An unexpected error occurred."
        });
    }
  }

  if (isTestimonialLoading || areSettingsLoading) {
    return <div className="flex items-center justify-center h-48"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (isEditing && !testimonial) {
      return <p>Testimonial not found.</p>
  }


  return (
    <Form {...form}>
       <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
            <CardHeader>
                <CardTitle>Testimonial Details</CardTitle>
                <CardDescription>Fill in the details for this testimonial.</CardDescription>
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
                            <FormField control={form.control} name={`authorName.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Author Name ({lang.toUpperCase()})</FormLabel><FormControl><Input {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name={`quote.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Quote ({lang.toUpperCase()})</FormLabel><FormControl><Textarea {...field} className="min-h-[150px]" dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
                            )}/>
                        </TabsContent>
                    ))}
                </Tabs>
                <FormField
                    control={form.control}
                    name="isVisible"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                    Visible on Homepage
                                </FormLabel>
                                <FormDescription>
                                    Show this testimonial on the public website.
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

        <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : (
                isEditing ? "Update Testimonial" : "Create Testimonial"
              )}
            </Button>
        </div>
      </form>
    </Form>
  );
}
