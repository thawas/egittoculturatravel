
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { collection, doc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Slider as SliderType, TranslatableString } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Loader2 } from "lucide-react";

const translatableStringSchema = z.record(z.string()).optional();

const sliderFormSchema = z.object({
  id: z.string().optional(),
  title: translatableStringSchema,
  altText: translatableStringSchema,
  description: translatableStringSchema,
  imageUrl: z.string().min(1, "Please enter a valid URL."),
  order: z.coerce.number().default(0),
  buttonText: translatableStringSchema.optional(),
  buttonUrl: z.string().url("Please enter a valid URL.").or(z.literal("")).optional(),
  overlayOpacity: z.number().min(0).max(100).default(20),
  overlayColor: z.string().optional(),
});

type SliderFormValues = z.infer<typeof sliderFormSchema>;

function isTranslatable(value: any): value is TranslatableString {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getTranslatableDefault(field: string | TranslatableString | undefined, languages: string[]): Record<string, string> {
    const defaultObj: Record<string, string> = {};
    languages.forEach(lang => {
        defaultObj[lang] = '';
    });

    if (isTranslatable(field)) {
        return { ...defaultObj, ...field };
    }
    if (typeof field === 'string') {
        const defaultLang = languages[0] || 'en';
        return { ...defaultObj, [defaultLang]: field };
    }
    return defaultObj;
}

type SliderFormProps = {
  slider?: SliderType | null;
  languages: string[];
  defaultLanguage: string;
};

export default function SliderForm({ slider: sliderData, languages, defaultLanguage }: SliderFormProps) {
  const isEditing = !!sliderData;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const form = useForm<SliderFormValues>({
    resolver: zodResolver(sliderFormSchema),
    defaultValues: {
      id: sliderData?.id || undefined,
      title: getTranslatableDefault(sliderData?.title, languages),
      altText: getTranslatableDefault(sliderData?.altText, languages),
      description: getTranslatableDefault(sliderData?.description, languages),
      imageUrl: sliderData?.imageUrl || "",
      order: sliderData?.order || 0,
      buttonText: getTranslatableDefault(sliderData?.buttonText, languages),
      buttonUrl: sliderData?.buttonUrl || "",
      overlayOpacity: sliderData?.overlayOpacity ?? 20,
      overlayColor: sliderData?.overlayColor || "#000000",
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: SliderFormValues) {
    try {
      const { id, ...data } = values;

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
      
      if (id) {
        const sliderRef = doc(firestore, "sliders", id);
        setDocumentNonBlocking(sliderRef, processedData, { merge: true });
      } else {
        addDocumentNonBlocking(collection(firestore, "sliders"), processedData);
      }

      toast({
        title: "Success!",
        description: `Slide successfully ${id ? 'updated' : 'created'}!`,
      });

      router.push("/admin/sliders");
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
        {isEditing && sliderData?.id && <input type="hidden" value={sliderData.id} {...form.register("id")} />}

        <Card>
            <CardHeader>
                <CardTitle>Slide Details</CardTitle>
                <CardDescription>Fill in the details for this slide.</CardDescription>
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
                            <FormField control={form.control} name={`title.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Title ({lang.toUpperCase()})</FormLabel><FormControl><Input {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name={`altText.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Image Alt Text ({lang.toUpperCase()})</FormLabel><FormControl><Input {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormDescription>Describe the image for screen readers and SEO.</FormDescription><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name={`description.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Description ({lang.toUpperCase()})</FormLabel><FormControl><Textarea {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name={`buttonText.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Button Text ({lang.toUpperCase()})</FormLabel><FormControl><Input {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
                            )}/>
                        </TabsContent>
                    ))}
                </Tabs>
                
                 <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Image URL</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="/images/hero.jpg" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="buttonUrl"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Button URL</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="/tours" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                 <FormField
                    control={form.control}
                    name="order"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Display Order</FormLabel>
                            <FormControl>
                                <Input type="number" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    <FormField
                        control={form.control}
                        name="overlayOpacity"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Overlay Opacity (%)</FormLabel>
                                <FormControl>
                                <Slider
                                        defaultValue={[field.value]}
                                        max={100}
                                        step={1}
                                        onValueChange={(value) => field.onChange(value[0])}
                                    />
                                </FormControl>
                                <FormDescription>
                                    Current: {field.value}%
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="overlayColor"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Overlay Color</FormLabel>
                                <FormControl>
                                    <Input type="color" {...field} className="h-12"/>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>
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
                isEditing ? "Update Slide" : "Create Slide"
              )}
            </Button>
        </div>
      </form>
    </Form>
  );
}

    