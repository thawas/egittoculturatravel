
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { collection, doc } from "firebase/firestore";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Slider as SliderType, LocalizationSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Loader2 } from "lucide-react";
import { getTranslatableDefault } from "@/lib/utils";
import { useEffect, useMemo } from "react";

const translatableStringSchema = z.record(z.string()).optional();

const sliderFormSchema = z.object({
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

type SliderFormProps = {
  sliderId?: string;
};

export default function SliderForm({ sliderId }: SliderFormProps) {
  const isEditing = !!sliderId;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const sliderRef = useMemoFirebase(() => sliderId ? doc(firestore, 'sliders', sliderId) : null, [firestore, sliderId]);
  const { data: sliderData, isLoading: isSliderLoading } = useDoc<SliderType>(sliderRef);

  const settingsRef = useMemoFirebase(() => doc(firestore, 'localization', 'site'), [firestore]);
  const { data: settings, isLoading: areSettingsLoading } = useDoc<LocalizationSettings>(settingsRef);
  
  const languages = useMemo(() => settings?.languages || ['en'], [settings]);
  const defaultLanguage = useMemo(() => settings?.defaultLanguage || 'en', [settings]);

  const form = useForm<SliderFormValues>({
    resolver: zodResolver(sliderFormSchema),
    defaultValues: {
      title: getTranslatableDefault(undefined, languages, defaultLanguage),
      altText: getTranslatableDefault(undefined, languages, defaultLanguage),
      description: getTranslatableDefault(undefined, languages, defaultLanguage),
      imageUrl: "",
      order: 0,
      buttonText: getTranslatableDefault(undefined, languages, defaultLanguage),
      buttonUrl: "",
      overlayOpacity: 20,
      overlayColor: "#000000",
    },
  });

  useEffect(() => {
    if (sliderData && languages.length > 0) {
        form.reset({
            title: getTranslatableDefault(sliderData.title, languages, defaultLanguage),
            altText: getTranslatableDefault(sliderData.altText, languages, defaultLanguage),
            description: getTranslatableDefault(sliderData.description, languages, defaultLanguage),
            imageUrl: sliderData.imageUrl,
            order: sliderData.order,
            buttonText: getTranslatableDefault(sliderData.buttonText, languages, defaultLanguage),
            buttonUrl: sliderData.buttonUrl,
            overlayOpacity: sliderData.overlayOpacity ?? 20,
            overlayColor: sliderData.overlayColor || "#000000",
        });
    }
  }, [sliderData, languages, defaultLanguage, form]);

  const { isSubmitting } = form.formState;

  async function onSubmit(values: SliderFormValues) {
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
      
      if (isEditing && sliderId) {
        const docRef = doc(firestore, "sliders", sliderId);
        setDocumentNonBlocking(docRef, processedData, { merge: true });
      } else {
        addDocumentNonBlocking(collection(firestore, "sliders"), processedData);
      }

      toast({
        title: "Success!",
        description: `Slide successfully ${isEditing ? 'updated' : 'created'}!`,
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

  if (isSliderLoading || areSettingsLoading) {
    return <div className="flex items-center justify-center h-48"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (isEditing && !sliderData) {
      return <p>Slider not found.</p>
  }

  return (
    <Form {...form}>
       <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
