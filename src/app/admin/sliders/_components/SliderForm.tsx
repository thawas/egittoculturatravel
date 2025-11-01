
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { collection, doc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Slider as SliderType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Slider } from "@/components/ui/slider";
import { Loader2 } from "lucide-react";

const sliderFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, "Title is required."),
  description: z.string().min(10, "Description must be at least 10 characters."),
  imageUrl: z.string().url("Please enter a valid URL."),
  order: z.coerce.number().default(0),
  buttonText: z.string().optional(),
  buttonUrl: z.string().url("Please enter a valid URL.").or(z.literal("")).optional(),
  overlayOpacity: z.number().min(0).max(100).default(20),
  overlayColor: z.string().optional(),
});

type SliderFormValues = z.infer<typeof sliderFormSchema>;

type SliderFormProps = {
  slider?: SliderType | null;
};

export default function SliderForm({ slider: sliderData }: SliderFormProps) {
  const isEditing = !!sliderData;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const form = useForm<SliderFormValues>({
    resolver: zodResolver(sliderFormSchema),
    defaultValues: {
      id: sliderData?.id || undefined,
      title: sliderData?.title || "",
      description: sliderData?.description || "",
      imageUrl: sliderData?.imageUrl || "",
      order: sliderData?.order || 0,
      buttonText: sliderData?.buttonText || "",
      buttonUrl: sliderData?.buttonUrl || "",
      overlayOpacity: sliderData?.overlayOpacity ?? 20,
      overlayColor: sliderData?.overlayColor || "#000000",
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: SliderFormValues) {
    try {
      const { id, ...data } = values;
      
      if (id) {
        const sliderRef = doc(firestore, "sliders", id);
        setDocumentNonBlocking(sliderRef, data, { merge: true });
      } else {
        addDocumentNonBlocking(collection(firestore, "sliders"), data);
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
                 <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g., Experience the Soul of Egypt" />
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
                            <FormLabel>Description (Subtitle)</FormLabel>
                            <FormControl>
                                <Textarea {...field} placeholder="e.g., Discover 7000 years of history..." />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Image URL</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="https://picsum.photos/seed/slide/1920/1080" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="buttonText"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Button Text</FormLabel>
                                <FormControl>
                                    <Input {...field} placeholder="e.g., Explore Tours" />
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
                </div>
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
