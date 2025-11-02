
"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import slugify from "slugify";

import { collection, doc, serverTimestamp } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

import type { Tour, TranslatableString, SiteSettings } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, PlusCircle, Trash2, Wand2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

const translatableStringSchema = z.record(z.string()).optional();

const itineraryItemSchema = z.object({
    day: z.number(),
    title: translatableStringSchema,
    description: translatableStringSchema,
});

const tourFormSchema = z.object({
  title: translatableStringSchema,
  slug: z.string().min(5, "Slug must be at least 5 characters.").regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  description: translatableStringSchema,
  price: z.object({
    adult: z.coerce.number().min(0, "Price must be a positive number.").optional(),
    child: z.coerce.number().min(0, "Price must be a positive number.").optional(),
  }),
  durationDays: z.coerce.number().min(1, "Duration must be at least 1 day."),
  durationNights: z.coerce.number().min(0, "Nights must be 0 or more."),
  gallery: z.string().min(1, "At least one image URL is required."),
  included: z.string().optional(),
  notIncluded: z.string().optional(),
  itinerary: z.array(itineraryItemSchema),

  destinations: z.array(z.string()).optional(),
  activities: z.array(z.string()).optional(),
  tripType: z.string().optional(),
  difficulty: z.string().optional(),
  tags: z.string().optional(),

  metaTitle: translatableStringSchema.optional(),
  metaDescription: translatableStringSchema.optional(),
  keywords: translatableStringSchema.optional(),
  createdAt: z.any().optional(),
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
  settings: SiteSettings;
  languages: string[];
  defaultLanguage: string;
};

export default function TourForm({ tour, settings, languages, defaultLanguage }: TourFormProps) {
  const isEditing = !!tour;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const getItineraryDefaults = () => {
     if (!tour || !tour.itinerary || !Array.isArray(tour.itinerary)) return [];
     return tour.itinerary.map(item => ({
        day: item.day,
        title: getTranslatableDefault(item.title, languages),
        description: getTranslatableDefault(item.description, languages),
     }));
  }

  const form = useForm<TourFormValues>({
    resolver: zodResolver(tourFormSchema),
    defaultValues: {
      title: getTranslatableDefault(tour?.title, languages),
      slug: tour?.slug || "",
      description: getTranslatableDefault(tour?.description, languages),
      price: {
        adult: typeof tour?.price === 'object' ? tour.price.adult : tour?.price,
        child: typeof tour?.price === 'object' ? tour.price.child : undefined,
      },
      durationDays: tour?.durationDays || 0,
      durationNights: tour?.durationNights || 0,
      gallery: tour?.gallery?.join('\n') || "",
      included: tour?.included?.join('\n') || "",
      notIncluded: tour?.notIncluded?.join('\n') || "",
      itinerary: getItineraryDefaults(),
      destinations: tour?.destinations?.map(d => typeof d === 'string' ? d : d.id) || [],
      activities: tour?.activities?.map(a => typeof a === 'string' ? a : a.id) || [],
      tripType: typeof tour?.tripType === 'string' ? tour.tripType : tour?.tripType?.id,
      difficulty: typeof tour?.difficulty === 'string' ? tour.difficulty : tour?.difficulty?.id,
      tags: tour?.tags?.join(', ') || '',
      metaTitle: getTranslatableDefault(tour?.metaTitle, languages),
      metaDescription: getTranslatableDefault(tour?.metaDescription, languages),
      keywords: getTranslatableDefault(tour?.keywords, languages),
      createdAt: tour?.createdAt,
    },
  });

    const { fields, append, remove, replace } = useFieldArray({
        control: form.control,
        name: "itinerary",
    });

  const { isSubmitting, errors } = form.formState;

  const handleGenerateItinerary = () => {
    const duration = form.getValues("durationDays");
    if (duration > 0) {
        const newItinerary = Array.from({ length: duration }, (_, i) => ({
            day: i + 1,
            title: getTranslatableDefault(undefined, languages),
            description: getTranslatableDefault(undefined, languages),
        }));
        replace(newItinerary);
    } else {
        toast({
            variant: "destructive",
            title: "Set Duration",
            description: "Please set the 'Duration (Days)' field to a number greater than 0 first.",
        });
    }
  };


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
      const { id, ...data } = values as any;

      const processedData: any = { ...data };
      Object.keys(processedData).forEach(keyStr => {
          const key = keyStr as keyof typeof processedData;
          if (['itinerary', 'createdAt', 'included', 'notIncluded', 'gallery', 'destinations', 'activities', 'tags', 'price'].includes(key)) return;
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
      
      const galleryUrls = data.gallery.split('\n').map((url:string) => url.trim()).filter((url:string) => url.length > 0);
      const includedItems = data.included?.split('\n').map((item:string) => item.trim()).filter((item:string) => item.length > 0) || [];
      const notIncludedItems = data.notIncluded?.split('\n').map((item:string) => item.trim()).filter((item:string) => item.length > 0) || [];
      const tagsArray = data.tags?.split(',').map((tag:string) => tag.trim()).filter((tag:string) => tag.length > 0) || [];

      // Handle optional price fields
      const price: any = {};
      if (data.price.adult !== undefined && !isNaN(data.price.adult)) {
        price.adult = Number(data.price.adult);
      }
      // Omit child price if it's undefined, null, or not a number
      if (data.price.child !== undefined && data.price.child !== null && !isNaN(data.price.child)) {
        price.child = Number(data.price.child);
      }

      const tourData = {
          ...processedData,
          itinerary: processedData.itinerary.map((item:any) => {
            const newItem = {...item};
            Object.keys(newItem).forEach(key => {
                const value = newItem[key];
                 if (isTranslatable(value)) {
                    const translatableValue = value as Record<string, string>;
                    languages.forEach(lang => {
                        if (!translatableValue[lang] && lang !== defaultLanguage) {
                            translatableValue[lang] = translatableValue[defaultLanguage];
                        }
                    });
                }
            });
            return newItem;
          }),
          duration: `${data.durationDays} Days / ${data.durationNights} Nights`,
          gallery: galleryUrls,
          imageUrl: galleryUrls[0] || "",
          included: includedItems,
          notIncluded: notIncludedItems,
          tags: tagsArray,
          price: Object.keys(price).length > 0 ? price : {},
          durationDays: Number(processedData.durationDays),
          durationNights: Number(processedData.durationNights),
          createdAt: isEditing ? data.createdAt : serverTimestamp(),
      };
      
      if (isEditing && tour?.id) {
        const tourRef = doc(firestore, "tours", tour.id);
        setDocumentNonBlocking(tourRef, tourData, { merge: true });
      } else {
        addDocumentNonBlocking(collection(firestore, "tours"), tourData);
      }
      
      toast({
        title: "Success!",
        description: `Tour successfully ${isEditing ? 'updated' : 'created'}!`,
      });

      router.push("/admin/tours");
      router.refresh();

    } catch (e: any) {
        console.error("Form submission error:", e);
        toast({
            variant: "destructive",
            title: "Error",
            description: e.message || "An unexpected error occurred."
        });
    }
  }

  function onInvalid(errors: any) {
    console.error("Form validation errors:", errors);
    toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please check the form for errors.",
    });
  }

  return (
    <Form {...form}>
       <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-8">
        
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
                                <FormItem>
                                    <FormLabel>Description ({lang.toUpperCase()})</FormLabel>
                                    <FormControl>
                                        <Textarea {...field} className="min-h-[200px]" dir={lang === 'ar' ? 'rtl' : 'ltr'} />
                                    </FormControl>
                                    <FormDescription>Supports Markdown for basic formatting. Use **bold**, *italics*, and - for bullet points.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </TabsContent>
                    ))}
                </Tabs>


                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <FormField
                        control={form.control}
                        name="price.adult"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Price (Adult)</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormDescription>Base price for one adult.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                     <FormField
                        control={form.control}
                        name="price.child"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Price (Child)</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormDescription>Optional price for one child.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                     <FormField
                        control={form.control}
                        name="durationDays"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Duration (Days)</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                     <FormField
                        control={form.control}
                        name="durationNights"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Duration (Nights)</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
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
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="included"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>What's Included</FormLabel>
                                <FormControl>
                                    <Textarea {...field} placeholder="One item per line..." className="min-h-[150px]" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="notIncluded"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>What's Not Included</FormLabel>
                                <FormControl>
                                    <Textarea {...field} placeholder="One item per line..." className="min-h-[150px]" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                 </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Categorization & Tags</CardTitle>
                <CardDescription>Help users filter and find this tour.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="tripType"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Trip Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a trip type" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {settings.tripTypes?.map(type => (
                                        <SelectItem key={type.id} value={type.id}>{type.en}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="difficulty"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Difficulty</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a difficulty" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                     {settings.difficulties?.map(level => (
                                        <SelectItem key={level.id} value={level.id}>{level.en}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                 <div>
                    <FormLabel>Destinations</FormLabel>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 p-4 border rounded-md">
                        {settings.destinations?.map((item) => (
                            <FormField
                            key={item.id}
                            control={form.control}
                            name="destinations"
                            render={({ field }) => {
                                return (
                                <FormItem key={item.id} className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                    <Checkbox
                                        checked={field.value?.includes(item.id)}
                                        onCheckedChange={(checked) => {
                                        return checked
                                            ? field.onChange([...(field.value || []), item.id])
                                            : field.onChange(
                                                field.value?.filter(
                                                (value) => value !== item.id
                                                )
                                            )
                                        }}
                                    />
                                    </FormControl>
                                    <FormLabel className="font-normal">{item.en}</FormLabel>
                                </FormItem>
                                )
                            }}
                            />
                        ))}
                    </div>
                </div>
                <div>
                    <FormLabel>Activities</FormLabel>
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 p-4 border rounded-md">
                        {settings.activities?.map((item) => (
                            <FormField
                            key={item.id}
                            control={form.control}
                            name="activities"
                            render={({ field }) => {
                                return (
                                <FormItem key={item.id} className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                    <Checkbox
                                        checked={field.value?.includes(item.id)}
                                        onCheckedChange={(checked) => {
                                        return checked
                                            ? field.onChange([...(field.value || []), item.id])
                                            : field.onChange(
                                                field.value?.filter(
                                                (value) => value !== item.id
                                                )
                                            )
                                        }}
                                    />
                                    </FormControl>
                                    <FormLabel className="font-normal">{item.en}</FormLabel>
                                </FormItem>
                                )
                            }}
                            />
                        ))}
                    </div>
                </div>
                <FormField
                    control={form.control}
                    name="tags"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tags</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="Nile, Pharaoh, Adventure" />
                            </FormControl>
                            <FormDescription>Comma-separated tags for additional searchability.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
            </CardContent>
        </Card>

        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Itinerary Builder</CardTitle>
                    <CardDescription>Add day-by-day details for the tour. All fields support multiple languages.</CardDescription>
                </div>
                <Button type="button" variant="outline" onClick={handleGenerateItinerary}>
                    <Wand2 className="mr-2 h-4 w-4" />
                    Generate from Duration
                </Button>
            </CardHeader>
            <CardContent className="space-y-6">
                 <Separator />
                {fields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <div className="flex justify-between items-center">
                            <h4 className="font-semibold text-lg">Day {index + 1}</h4>
                             <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                onClick={() => remove(index)}
                                className="absolute top-2 right-2 h-7 w-7"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                        <Tabs defaultValue={defaultLanguage} className="w-full">
                            <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${languages.length}, 1fr)`}}>
                                {languages.map(lang => (
                                    <TabsTrigger key={lang} value={lang}>{lang.toUpperCase()}</TabsTrigger>
                                ))}
                            </TabsList>
                            {languages.map(lang => (
                                <TabsContent key={lang} value={lang} className="space-y-4 pt-4">
                                     <FormField
                                        control={form.control}
                                        name={`itinerary.${index}.title.${lang}`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Title ({lang.toUpperCase()})</FormLabel>
                                                <FormControl><Input {...field} placeholder={`Day ${index + 1} Title`} dir={lang === 'ar' ? 'rtl' : 'ltr'}/></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name={`itinerary.${index}.description.${lang}`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Description ({lang.toUpperCase()})</FormLabel>
                                                <FormControl><Textarea {...field} placeholder={`Details for day ${index + 1}`} className="min-h-[120px]" dir={lang === 'ar' ? 'rtl' : 'ltr'}/></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </TabsContent>
                            ))}
                        </Tabs>
                    </div>
                ))}
                 <Button
                    type="button"
                    variant="outline"
                    onClick={() => append({ day: fields.length + 1, title: getTranslatableDefault(undefined, languages), description: getTranslatableDefault(undefined, languages) })}
                >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Day Manually
                </Button>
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

    