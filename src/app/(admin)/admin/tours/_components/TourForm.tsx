
"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import slugify from "slugify";

import { collection, doc, serverTimestamp, query } from "firebase/firestore";
import { useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

import type { Tour, TranslatableString, LocalizationSettings, Category } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, PlusCircle, Trash2, Wand2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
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
  price: z.coerce.number().min(0, "Price must be a positive number."),
  duration_days: z.coerce.number().min(0, "Days must be a positive number."),
  duration_nights: z.coerce.number().min(0, "Nights must be a positive number."),
  imageUrl: z.string().min(1, "A valid image URL is required."),
  itinerary: z.array(itineraryItemSchema),
  metaTitle: translatableStringSchema.optional(),
  metaDescription: translatableStringSchema.optional(),
  keywords: translatableStringSchema.optional(),
  categoryIds: z.array(z.string()).optional(),
  createdAt: z.any().optional(),
});


type TourFormValues = z.infer<typeof tourFormSchema>;

function getTranslatableDefault(field: string | TranslatableString | undefined, languages: string[], defaultLanguage: string): Record<string, string> {
    const defaultObj: Record<string, string> = {};
    languages.forEach(lang => {
        defaultObj[lang] = '';
    });

    if (typeof field === 'object' && field !== null && !Array.isArray(field)) {
        Object.keys(defaultObj).forEach(lang => {
            defaultObj[lang] = (field as any)[lang] || '';
        });
        return defaultObj;
    }

    if (typeof field === 'string') {
        defaultObj[defaultLanguage] = field;
    }

    return defaultObj;
}


type TourFormProps = {
  tourId?: string;
};

export default function TourForm({ tourId }: TourFormProps) {
  const firestore = useFirestore();
  const isEditing = !!tourId;
  
  const tourRef = useMemoFirebase(() => tourId ? doc(firestore, 'tours', tourId) : null, [firestore, tourId]);
  const { data: tour, isLoading: isTourLoading } = useDoc<Tour>(tourRef);

  const settingsRef = useMemoFirebase(() => doc(firestore, 'localization', 'site'), [firestore]);
  const { data: settings, isLoading: areSettingsLoading } = useDoc<LocalizationSettings>(settingsRef);
  
  const categoriesQuery = useMemoFirebase(() => query(collection(firestore, 'categories')), [firestore]);
  const { data: categories, isLoading: areCategoriesLoading } = useCollection<Category>(categoriesQuery);

  const languages = useMemo(() => settings?.languages || ['en'], [settings]);
  const defaultLanguage = useMemo(() => settings?.defaultLanguage || 'en', [settings]);

  const { toast } = useToast();
  const router = useRouter();
  
  const getItineraryDefaults = (tourData: Tour | null, langs: string[], defaultLang: string) => {
    if (!tourData || !tourData.itinerary) return [];
    try {
        const parsed = typeof tourData.itinerary === 'string' ? JSON.parse(tourData.itinerary) : tourData.itinerary;
        if (Array.isArray(parsed)) {
             return parsed.map(item => ({
                day: item.day,
                title: getTranslatableDefault(item.title, langs, defaultLang),
                description: getTranslatableDefault(item.description, langs, defaultLang),
             }));
        }
    } catch(e) {
        console.error("Failed to parse itinerary JSON:", e);
    }
    return [];
  }

  const form = useForm<TourFormValues>({
    resolver: zodResolver(tourFormSchema),
    defaultValues: {
        title: getTranslatableDefault(undefined, languages, defaultLanguage),
        slug: "",
        description: getTranslatableDefault(undefined, languages, defaultLanguage),
        price: 0,
        duration_days: 0,
        duration_nights: 0,
        imageUrl: "",
        itinerary: [],
        metaTitle: getTranslatableDefault(undefined, languages, defaultLanguage),
        metaDescription: getTranslatableDefault(undefined, languages, defaultLanguage),
        keywords: getTranslatableDefault(undefined, languages, defaultLanguage),
        categoryIds: [],
    },
  });

  useEffect(() => {
    if (tour && languages.length > 0) {
        form.reset({
            title: getTranslatableDefault(tour.title, languages, defaultLanguage),
            slug: tour.slug || "",
            description: getTranslatableDefault(tour.description, languages, defaultLanguage),
            price: tour.price || 0,
            duration_days: tour.duration_days || 0,
            duration_nights: tour.duration_nights || 0,
            imageUrl: tour.imageUrl || "",
            itinerary: getItineraryDefaults(tour, languages, defaultLanguage),
            metaTitle: getTranslatableDefault(tour.metaTitle, languages, defaultLanguage),
            metaDescription: getTranslatableDefault(tour.metaDescription, languages, defaultLanguage),
            keywords: getTranslatableDefault(tour.keywords, languages, defaultLanguage),
            categoryIds: tour.categoryIds || [],
            createdAt: tour.createdAt,
        });
    }
  }, [tour, languages, defaultLanguage, form]);


    const { fields, append, remove, replace } = useFieldArray({
        control: form.control,
        name: "itinerary",
    });

  const { isSubmitting } = form.formState;

  const handleGenerateItinerary = () => {
    const duration = form.getValues('duration_days');
    if (duration > 0) {
        const newItinerary = Array.from({ length: duration }, (_, i) => ({
            day: i + 1,
            title: getTranslatableDefault(undefined, languages, defaultLanguage),
            description: getTranslatableDefault(undefined, languages, defaultLanguage),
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
      if (!form.getValues("imageUrl")) {
        form.setValue("imageUrl", `/images/tour-${slug}.jpg`);
      }
    }
  }, [titleEnValue, isEditing, form, defaultLanguage]);
  
  async function onSubmit(values: TourFormValues) {
    if (!settings) return;
    try {
      const { ...data } = values;

      const processedData: any = { ...data };
      Object.keys(processedData).forEach(keyStr => {
          const key = keyStr as keyof typeof processedData;
          if (['itinerary', 'createdAt', 'categoryIds'].includes(key)) return;
          const value = processedData[key];
          if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
              const translatableValue = value as Record<string, string>;
              languages.forEach(lang => {
                  if (!translatableValue[lang] && lang !== defaultLanguage) {
                      translatableValue[lang] = translatableValue[defaultLanguage];
                  }
              });
          }
      });
      
      const tourData = {
          ...processedData,
          itinerary: JSON.stringify(processedData.itinerary.map((item:any) => {
            const newItem = {...item};
            Object.keys(newItem).forEach(key => {
                const value = newItem[key];
                 if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                    const translatableValue = value as Record<string, string>;
                    languages.forEach(lang => {
                        if (!translatableValue[lang] && lang !== defaultLanguage) {
                            translatableValue[lang] = translatableValue[defaultLanguage];
                        }
                    });
                }
            });
            return newItem;
          })),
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
  
  const renderCategoryCheckboxes = (type: 'destination' | 'activity' | 'tripType' | 'difficulty') => {
    const relevantCategories = categories?.filter(c => c.type === type) || [];
    if (relevantCategories.length === 0) return null;

    const typeTitle = type.charAt(0).toUpperCase() + type.slice(1).replace('Type', ' Type');

    return (
        <Card>
            <CardHeader>
                <CardTitle className="capitalize">{typeTitle}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                 <FormField
                    control={form.control}
                    name="categoryIds"
                    render={() => (
                        <>
                        {relevantCategories.map((item) => (
                            <FormField
                            key={item.id}
                            control={form.control}
                            name="categoryIds"
                            render={({ field }) => {
                                return (
                                <FormItem
                                    key={item.id}
                                    className="flex flex-row items-start space-x-3 space-y-0"
                                >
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
                                    <FormLabel className="font-normal">
                                        {getTranslatableDefault(item.name, languages, defaultLanguage)[defaultLanguage]}
                                    </FormLabel>
                                </FormItem>
                                )
                            }}
                            />
                        ))}
                        </>
                    )}
                    />
            </CardContent>
        </Card>
    )
  }


  if (isTourLoading || areSettingsLoading || areCategoriesLoading) {
    return <div className="flex items-center justify-center h-48"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }
  
  if (isEditing && !tour) {
    return <p>Tour not found.</p>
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


                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Price ({settings?.defaultCurrency})</FormLabel>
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
                        name="duration_days"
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
                        name="duration_nights"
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
                    name="imageUrl"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Main Image URL</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="Enter one image URL" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
            </CardContent>
        </Card>
        
        <div className="space-y-8">
            {renderCategoryCheckboxes('destination')}
            {renderCategoryCheckboxes('activity')}
            {renderCategoryCheckboxes('tripType')}
            {renderCategoryCheckboxes('difficulty')}
        </div>

        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Itinerary Builder</CardTitle>
                    <CardDescription>Add day-by-day details for the tour. All fields support multiple languages.</CardDescription>
                </div>
                 <div className="flex items-center gap-2">
                    <Button type="button" variant="outline" onClick={handleGenerateItinerary}>
                        <Wand2 className="mr-2 h-4 w-4" />
                        Generate Days
                    </Button>
                </div>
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
                    onClick={() => append({ day: fields.length + 1, title: getTranslatableDefault(undefined, languages, defaultLanguage), description: getTranslatableDefault(undefined, languages, defaultLanguage) })}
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
