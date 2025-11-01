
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

const translatableStringSchema = z.object({
  en: z.string().min(1, "English value is required."),
  ar: z.string().optional(),
  it: z.string().optional(),
});

const tourFormSchema = z.object({
  id: z.string().optional(),
  title: translatableStringSchema,
  slug: z.string().min(5, "Slug must be at least 5 characters.").regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  description: translatableStringSchema,
  price: z.coerce.number().min(0, "Price must be a positive number."),
  duration: z.string().min(3, "Duration is required."),
  gallery: z.string().min(1, "At least one image URL is required."),
  itinerary: translatableStringSchema.refine((data) => {
    try {
        const parsedEn = JSON.parse(data.en);
        if (data.ar) {
            const parsedAr = JSON.parse(data.ar);
            if(data.it) {
                const parsedIt = JSON.parse(data.it);
                return Array.isArray(parsedEn) && Array.isArray(parsedAr) && Array.isArray(parsedIt);
            }
            return Array.isArray(parsedEn) && Array.isArray(parsedAr);
        }
        return Array.isArray(parsedEn);
    } catch (e) {
      return false;
    }
  }, { message: "Invalid JSON format for itinerary. Must be an array in all languages." }),
  metaTitle: translatableStringSchema.optional(),
  metaDescription: translatableStringSchema.optional(),
  keywords: translatableStringSchema.optional(),
});


type TourFormValues = z.infer<typeof tourFormSchema>;

// Helper to check if a value is a TranslatableString
function isTranslatable(value: any): value is TranslatableString {
    return typeof value === 'object' && value !== null && ('en' in value || 'ar' in value || 'it' in value);
}

// Helper to get default translatable values
function getTranslatableDefault(field: string | TranslatableString | undefined): TranslatableString {
    if (isTranslatable(field)) {
        return { en: field.en || '', ar: field.ar || '', it: field.it || '' };
    }
    return { en: typeof field === 'string' ? field : '', ar: '', it: '' };
}

type TourFormProps = {
  tour?: Tour | null;
};

export default function TourForm({ tour }: TourFormProps) {
  const isEditing = !!tour;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const defaultItinerary = tour?.itinerary ?
    (isTranslatable(tour.itinerary) ? 
        { 
            en: JSON.stringify(tour.itinerary.en || [], null, 2), 
            ar: JSON.stringify(tour.itinerary.ar || [], null, 2),
            it: JSON.stringify(tour.itinerary.it || [], null, 2),
        } :
        { en: JSON.stringify(tour.itinerary, null, 2), ar: "[]", it: "[]" }
    ) : 
    { en: "[]", ar: "[]", it: "[]" };

  const form = useForm<TourFormValues>({
    resolver: zodResolver(tourFormSchema),
    defaultValues: {
      id: tour?.id?.toString() || undefined,
      title: getTranslatableDefault(tour?.title),
      slug: tour?.slug || "",
      description: getTranslatableDefault(tour?.description),
      price: tour?.price || 0,
      duration: tour?.duration || "",
      gallery: tour?.gallery?.join('\n') || "",
      itinerary: defaultItinerary,
      metaTitle: getTranslatableDefault(tour?.metaTitle),
      metaDescription: getTranslatableDefault(tour?.metaDescription),
      keywords: getTranslatableDefault(tour?.keywords),
    },
  });

  const { isSubmitting } = form.formState;

  const titleEnValue = form.watch("title.en");
  useEffect(() => {
    if (!isEditing && titleEnValue) {
      const slug = slugify(titleEnValue, { lower: true, strict: true });
      form.setValue("slug", slug);
      if (!form.getValues("gallery")) {
        form.setValue("gallery", `https://picsum.photos/seed/${slug}/600/400`);
      }
    }
  }, [titleEnValue, isEditing, form]);
  
  async function onSubmit(values: TourFormValues) {
    try {
      const { id, ...data } = values;
      
      const galleryUrls = data.gallery.split('\n').map(url => url.trim()).filter(url => url.length > 0);
      
      const tourData = {
          ...data,
          itinerary: {
              en: JSON.parse(data.itinerary.en),
              ar: JSON.parse(data.itinerary.ar || '[]'),
              it: JSON.parse(data.itinerary.it || '[]'),
          },
          gallery: galleryUrls,
          imageUrl: galleryUrls[0] || "",
          price: Number(data.price),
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
                        <FormField control={form.control} name="description.en" render={({ field }) => (
                            <FormItem><FormLabel>Description (EN)</FormLabel><FormControl><Textarea {...field} className="min-h-[150px]" /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="itinerary.en" render={({ field }) => (
                            <FormItem><FormLabel>Itinerary (EN - JSON format)</FormLabel><FormControl><Textarea {...field} className="min-h-[250px] font-mono" /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                    <TabsContent value="ar" className="space-y-6 pt-4">
                        <FormField control={form.control} name="title.ar" render={({ field }) => (
                            <FormItem><FormLabel>Title (AR)</FormLabel><FormControl><Input {...field} dir="rtl" /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="description.ar" render={({ field }) => (
                            <FormItem><FormLabel>Description (AR)</FormLabel><FormControl><Textarea {...field} className="min-h-[150px]" dir="rtl" /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="itinerary.ar" render={({ field }) => (
                            <FormItem><FormLabel>Itinerary (AR - JSON format)</FormLabel><FormControl><Textarea {...field} className="min-h-[250px] font-mono" dir="rtl" /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                     <TabsContent value="it" className="space-y-6 pt-4">
                        <FormField control={form.control} name="title.it" render={({ field }) => (
                            <FormItem><FormLabel>Title (IT)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="description.it" render={({ field }) => (
                            <FormItem><FormLabel>Description (IT)</FormLabel><FormControl><Textarea {...field} className="min-h-[150px]" /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="itinerary.it" render={({ field }) => (
                            <FormItem><FormLabel>Itinerary (IT - JSON format)</FormLabel><FormControl><Textarea {...field} className="min-h-[250px] font-mono" /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                </Tabs>


                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Price ($)</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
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
                <Tabs defaultValue="en" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="en">English</TabsTrigger>
                        <TabsTrigger value="ar">Arabic</TabsTrigger>
                        <TabsTrigger value="it">Italian</TabsTrigger>
                    </TabsList>
                    <TabsContent value="en" className="space-y-6 pt-4">
                        <FormField control={form.control} name="metaTitle.en" render={({ field }) => (
                            <FormItem><FormLabel>Meta Title (EN)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="metaDescription.en" render={({ field }) => (
                            <FormItem><FormLabel>Meta Description (EN)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="keywords.en" render={({ field }) => (
                            <FormItem><FormLabel>Keywords (EN)</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Comma-separated keywords.</FormDescription><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                    <TabsContent value="ar" className="space-y-6 pt-4">
                       <FormField control={form.control} name="metaTitle.ar" render={({ field }) => (
                            <FormItem><FormLabel>Meta Title (AR)</FormLabel><FormControl><Input {...field} dir="rtl" /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="metaDescription.ar" render={({ field }) => (
                            <FormItem><FormLabel>Meta Description (AR)</FormLabel><FormControl><Textarea {...field} dir="rtl" /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="keywords.ar" render={({ field }) => (
                            <FormItem><FormLabel>Keywords (AR)</FormLabel><FormControl><Input {...field} dir="rtl" /></FormControl><FormDescription>Comma-separated keywords.</FormDescription><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                     <TabsContent value="it" className="space-y-6 pt-4">
                       <FormField control={form.control} name="metaTitle.it" render={({ field }) => (
                            <FormItem><FormLabel>Meta Title (IT)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="metaDescription.it" render={({ field }) => (
                            <FormItem><FormLabel>Meta Description (IT)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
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
                isEditing ? "Update Tour" : "Create Tour"
              )}
            </Button>
        </div>
      </form>
    </Form>
  );
}
