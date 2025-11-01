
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

import type { Tour } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Loader2 } from "lucide-react";

const tourFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(5, "Title must be at least 5 characters."),
  slug: z.string().min(5, "Slug must be at least 5 characters.").regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  description: z.string().min(20, "Description must be at least 20 characters."),
  price: z.coerce.number().min(0, "Price must be a positive number."),
  duration: z.string().min(3, "Duration is required."),
  gallery: z.string().min(1, "At least one image URL is required."),
  itinerary: z.string().refine((val) => {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed);
    } catch (e) {
      return false;
    }
  }, { message: "Invalid JSON format for itinerary. Must be an array." }),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  keywords: z.string().optional(),
});


type TourFormValues = z.infer<typeof tourFormSchema>;

type TourFormProps = {
  tour?: Tour | null;
};

export default function TourForm({ tour }: TourFormProps) {
  const isEditing = !!tour;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const form = useForm<TourFormValues>({
    resolver: zodResolver(tourFormSchema),
    defaultValues: {
      id: tour?.id?.toString() || undefined,
      title: tour?.title || "",
      slug: tour?.slug || "",
      description: tour?.description || "",
      price: tour?.price || 0,
      duration: tour?.duration || "",
      gallery: tour?.gallery?.join('\n') || "",
      itinerary: tour?.itinerary ? JSON.stringify(tour.itinerary, null, 2) : "[]",
      metaTitle: tour?.metaTitle || "",
      metaDescription: tour?.metaDescription || "",
      keywords: tour?.keywords || "",
    },
  });

  const { isSubmitting } = form.formState;

  const titleValue = form.watch("title");
  useEffect(() => {
    if (!isEditing && titleValue) {
      const slug = slugify(titleValue, { lower: true, strict: true });
      form.setValue("slug", slug);
      if (!form.getValues("gallery")) {
        form.setValue("gallery", `https://picsum.photos/seed/${slug}/600/400`);
      }
    }
  }, [titleValue, isEditing, form]);
  
  async function onSubmit(values: TourFormValues) {
    try {
      const { id, ...data } = values;
      
      const galleryUrls = data.gallery.split('\n').map(url => url.trim()).filter(url => url.length > 0);
      
      const tourData = {
          ...data,
          itinerary: JSON.parse(data.itinerary),
          gallery: galleryUrls,
          imageUrl: galleryUrls[0] || "",
          price: Number(data.price),
          createdAt: serverTimestamp(),
      };

      if (id) {
        // Update existing tour
        const tourRef = doc(firestore, "tours", id);
        setDocumentNonBlocking(tourRef, tourData, { merge: true });
      } else {
        // Create new tour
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
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g., The Grand Pyramids Discovery" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="slug"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Slug</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g., grand-pyramids-discovery" />
                            </FormControl>
                            <FormDescription>This is the URL-friendly version of the title.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                 <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                                <Textarea {...field} placeholder="A detailed summary of the tour..." className="min-h-[150px]" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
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
                <FormField
                    control={form.control}
                    name="itinerary"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Itinerary (JSON format)</FormLabel>
                            <FormControl>
                                <Textarea {...field} className="min-h-[250px] font-mono" />
                            </FormControl>
                            <FormDescription>Enter a valid JSON array of daily itinerary items.</FormDescription>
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
            </Header>
             <CardContent className="grid gap-6">
                <FormField
                    control={form.control}
                    name="metaTitle"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Meta Title</FormLabel>
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                            <FormDescription>Appears in the browser tab and search results. Aim for 50-60 characters.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="metaDescription"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Meta Description</FormLabel>
                            <FormControl>
                                <Textarea {...field} />
                            </FormControl>
                             <FormDescription>A brief summary for search results. Aim for 150-160 characters.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="keywords"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Keywords</FormLabel>
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                            <FormDescription>Comma-separated keywords relevant to the tour.</FormDescription>
                            <FormMessage />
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
                isEditing ? "Update Tour" : "Create Tour"
              )}
            </Button>
        </div>
      </form>
    </Form>
  );
}

    