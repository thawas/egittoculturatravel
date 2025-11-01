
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

import type { Tour, TranslatableString } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";

const translatableStringSchema = z.record(z.string()).optional();

const tourFormSchema = z.object({
  id: z.string().optional(),
  title: translatableStringSchema,
  slug: z.string().min(5, "Slug must be at least 5 characters.").regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  description: translatableStringSchema,
  price: z.coerce.number().min(0, "Price must be a positive number."),
  duration: z.string().min(3, "Duration is required."),
  gallery: z.string().min(1, "At least one image URL is required."),
  itinerary: translatableStringSchema.refine((data) => {
    if (!data) return true;
    try {
        for (const lang in data) {
            if (data[lang]) {
                const parsed = JSON.parse(data[lang]);
                if (!Array.isArray(parsed)) return false;
            }
        }
        return true;
    } catch (e) {
      return false;
    }
  }, { message: "Invalid JSON format for itinerary. Must be an array in all provided languages." }),
  metaTitle: translatableStringSchema.optional(),
  metaDescription: translatableStringSchema.optional(),
  keywords: translatableStringSchema.optional(),
});


type TourFormValues = z.infer<typeof tourFormSchema>;

// Helper to check if a value is a TranslatableString
function isTranslatable(value: any): value is TranslatableString {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Helper to get default translatable values
function getTranslatableDefault(field: string | TranslatableString | undefined, languages: string[]): Record<string, string> {
    const defaultObj: Record<string, string> = {};
    languages.forEach(lang => defaultObj[lang] = '');

    if (isTranslatable(field)) {
        return { ...defaultObj, ...field };
    }
    if (typeof field === 'string') {
        return { ...defaultObj, en: field }; // Assuming 'en' is a default lang if field is string
    }
    return defaultObj;
}

type TourFormProps = {
  tour?: Tour | null;
  languages: string[];
  defaultLanguage: string;
};

export default function TourForm({ tour, languages, defaultLanguage }: TourFormProps) {
  const isEditing = !!tour;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const getItineraryDefaults = () => {
    const defaults: Record<string, string> = {};
    languages.forEach(lang => {
        let itineraryContent = "[]";
        if (tour?.itinerary) {
            if (isTranslatable(tour.itinerary) && tour.itinerary[lang]) {
                itineraryContent = JSON.stringify(tour.itinerary[lang], null, 2);
            } else if (lang === defaultLanguage && !isTranslatable(tour.itinerary)) {
                itineraryContent = JSON.stringify(tour.itinerary, null, 2);
            }
        }
        defaults[lang] = itineraryContent;
    });
    return defaults;
  }

  const form = useForm<TourFormValues>({
    resolver: zodResolver(tourFormSchema),
    defaultValues: {
      id: tour?.id?.toString() || undefined,
      title: getTranslatableDefault(tour?.title, languages),
      slug: tour?.slug || "",
      description: getTranslatableDefault(tour?.description, languages),
      price: tour?.price || 0,
      duration: tour?.duration || "",
      gallery: tour?.gallery?.join('\n') || "",
      itinerary: getItineraryDefaults(),
      metaTitle: getTranslatableDefault(tour?.metaTitle, languages),
      metaDescription: getTranslatableDefault(tour?.metaDescription, languages),
      keywords: getTranslatableDefault(tour?.keywords, languages),
    },
  });

  const { isSubmitting } = form.formState;

  const titleEnValue = form.watch(`title.${defaultLanguage}`);
  useEffect(() => {
    if (!isEditing && titleEnValue) {
      const slug = slugify(titleEnValue, { lower: true, strict: true });
      form.setValue("slug", slug);
      if (!form.getValues("gallery")) {
        form.setValue("gallery", `https://picsum.photos/seed/${slug}/600/400`);
      }
    }
  }, [titleEnValue, isEditing, form, defaultLanguage]);
  
  async function onSubmit(values: TourFormValues) {
    try {
      const { id, ...data } = values;

      const processedData = { ...data };
      Object.keys(processedData).forEach(keyStr => {
          const key = keyStr as keyof typeof processedData;
          const value = processedData[key];
          if (isTranslatable(value)) {
              const translatableValue = value as Record<string, string>;
              languages.forEach(lang => {
                  if (!translatableValue[lang] && lang !== defaultLanguage) {
                      translatableValue[lang] = translatableValue[defaultLanguage];
                  }
              });
          }
      });
      
      const galleryUrls = processedData.gallery.split('\n').map(url => url.trim()).filter(url => url.length > 0);
      
      const itineraryParsed: Record<string, any> = {};
      if (processedData.itinerary) {
          for (const lang in processedData.itinerary) {
              itineraryParsed[lang] = JSON.parse(processedData.itinerary[lang] || '[]');
          }
      }

      const tourData = {
          ...processedData,
          itinerary: itineraryParsed,
          gallery: galleryUrls,
          imageUrl: galleryUrls[0] || "",
          price: Number(processedData.price),
          createdAt: serverTimestamp(),
      };

      if (id) {
        const tourRef = doc(firestore, "tours", id);
        setDocumentNonBlocking(tourRef, tourData, { merge: true });
      } else {
        addDocumentNonBlocking(collection(firestore, "tours"), tourData);
      }
      
      toast({
        title: "Success!",
        description: `Tour successfully ${id ? 'updated' : 'created'}!`,
      });

      router.push("/admin/tours");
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
        {isEditing && tour?.id && <input type="hidden" value={tour.id} {...form.register("id")} />}

        <Card>
            <CardHeader>
                <CardTitle>Tour Details</CardTitle>
                <CardDescription>Fill in the main details for this tour.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
                 <FormField
                    control={form.control}
                    name="slug"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Slug</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g., grand-pyramids-discovery" />
                            </FormControl>
                            <FormDescription>This is the URL-friendly version of the title. It is not translatable and should be unique.</FormDescription>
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
                            <FormField control={form.control} name={`description.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Description ({lang.toUpperCase()})</FormLabel><FormControl><Textarea {...field} className="min-h-[150px]" dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name={`itinerary.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Itinerary ({lang.toUpperCase()} - JSON format)</FormLabel><FormControl><Textarea {...field} className="min-h-[250px] font-mono" dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
                            )}/>
                        </TabsContent>
                    ))}
                </Tabs>


                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Base Price</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormDescription>Price in your store's default currency (e.g., USD).</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                     <FormField
                        control={form.control}
                        name="duration"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Duration</FormLabel>
                                <FormControl>
                                    <Input {...field} placeholder="e.g., 9 Days / 8 Nights" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>
                 <FormField
                    control={form.control}
                    name="gallery"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Image Gallery URLs</FormLabel>
                            <FormControl>
                                <Textarea {...field} placeholder="Enter one image URL per line" className="min-h-[120px]" />
                            </FormControl>
                             <FormDescription>The first URL will be the main image. Add multiple URLs for a gallery.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
            </CardContent>
        </Card>

        <Card>
             <CardHeader>
                <CardTitle>SEO Details</CardTitle>
                <CardDescription>Improve search engine visibility for this tour page.</CardDescription>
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
                                <FormItem><FormLabel>Meta Title ({lang.toUpperCase()})</FormLabel><FormControl><Input {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name={`metaDescription.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Meta Description ({lang.toUpperCase()})</FormLabel><FormControl><Textarea {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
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
                isEditing ? "Update Tour" : "Create Tour"
              )}
            </Button>
        </div>
      </form>
    </Form>
  );
}

    