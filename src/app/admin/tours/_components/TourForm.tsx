
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useFormStatus } from "react-dom";
import { useActionState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

import type { Tour } from "@/lib/types";
import { upsertTour } from "@/app/admin/tours/actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2 } from "lucide-react";

const tourFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(5, "Title must be at least 5 characters."),
  slug: z.string().min(5, "Slug must be at least 5 characters."),
  description: z.string().min(20, "Description must be at least 20 characters."),
  price: z.coerce.number().min(0, "Price must be a positive number."),
  duration: z.string().min(3, "Duration is required."),
  itinerary: z.string().min(20, "Itinerary must be at least 20 characters."),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  keywords: z.string().optional(),
});

type TourFormValues = z.infer<typeof tourFormSchema>;

type TourFormProps = {
  tour?: Tour | null;
};

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          {isEditing ? "Updating..." : "Creating..."}
        </>
      ) : (
        isEditing ? "Update Tour" : "Create Tour"
      )}
    </Button>
  );
}

export default function TourForm({ tour }: TourFormProps) {
  const isEditing = !!tour;
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<TourFormValues>({
    resolver: zodResolver(tourFormSchema),
    defaultValues: {
      id: tour?.id?.toString() || undefined,
      title: tour?.title || "",
      slug: tour?.slug || "",
      description: tour?.description || "",
      price: tour?.price || 0,
      duration: tour?.duration || "",
      itinerary: tour?.itinerary ? JSON.stringify(tour.itinerary, null, 2) : "",
      metaTitle: tour?.metaTitle || "",
      metaDescription: tour?.metaDescription || "",
      keywords: tour?.keywords || "",
    },
  });
  
  const [formState, formAction] = useActionState(upsertTour, { status: "idle", message: "" });
  
  useEffect(() => {
    if (formState.status === "success") {
      toast({
        title: "Success!",
        description: formState.message,
      });
      router.push("/admin/tours");
    } else if (formState.status === "error") {
      toast({
        variant: "destructive",
        title: "Error",
        description: formState.message,
      });
    }
  }, [formState, router, toast]);

  return (
    <Form {...form}>
       <form action={formAction}>
        {/* Hidden id field for editing */}
        {isEditing && <input type="hidden" {...form.register("id")} />}

        <div className="grid gap-8">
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
                                    <Textarea {...field} rows={5} placeholder="A brief summary of the tour." />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                    <div className="grid md:grid-cols-2 gap-6">
                        <FormField
                            control={form.control}
                            name="price"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Price (USD)</FormLabel>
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
                                        <Input {...field} placeholder="e.g., 10 Days / 9 Nights" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                            />
                    </div>
                     <FormField
                        control={form.control}
                        name="itinerary"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Itinerary (JSON format)</FormLabel>
                                <FormControl>
                                    <Textarea {...field} rows={15} placeholder='[{"day": 1, "title": "...", "description": "..."}]' />
                                </FormControl>
                                 <FormMessage />
                            </FormItem>
                        )}
                        />
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>SEO Details</CardTitle>
                    <CardDescription>Optional SEO meta tags for this tour page.</CardDescription>
                </CardHeader>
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
                                    <Textarea {...field} rows={3} />
                                </FormControl>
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
                                    <Input {...field} placeholder="e.g., egypt, pyramids, nile cruise" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                </CardContent>
            </Card>
            
            <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
                <SubmitButton isEditing={isEditing} />
            </div>
        </div>
       </form>
    </Form>
  );
}
