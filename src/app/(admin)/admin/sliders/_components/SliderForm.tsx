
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

const translatableStringSchema = z.object({
  en: z.string().min(1, "English value is required."),
  ar: z.string().optional(),
  it: z.string().optional(),
});

const sliderFormSchema = z.object({
  id: z.string().optional(),
  title: translatableStringSchema,
  description: translatableStringSchema,
  imageUrl: z.string().url("Please enter a valid URL."),
  order: z.coerce.number().default(0),
  buttonText: translatableStringSchema.optional(),
  buttonUrl: z.string().url("Please enter a valid URL.").or(z.literal("")).optional(),
  overlayOpacity: z.number().min(0).max(100).default(20),
  overlayColor: z.string().optional(),
});

type SliderFormValues = z.infer<typeof sliderFormSchema>;

function isTranslatable(value: any): value is TranslatableString {
    return typeof value === 'object' && value !== null && ('en' in value || 'ar' in value || 'it' in value);
}

function getTranslatableDefault(field: string | TranslatableString | undefined): TranslatableString {
    if (isTranslatable(field)) {
        return { en: field.en || '', ar: field.ar || '', it: field.it || '' };
    }
    return { en: typeof field === 'string' ? field : '', ar: '', it: '' };
}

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
      title: getTranslatableDefault(sliderData?.title),
      description: getTranslatableDefault(sliderData?.description),
      imageUrl: sliderData?.imageUrl || "",
      order: sliderData?.order || 0,
      buttonText: getTranslatableDefault(sliderData?.buttonText),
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
                            <FormItem><FormLabel>Description (EN)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="buttonText.en" render={({ field }) => (
                            <FormItem><FormLabel>Button Text (EN)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                    <TabsContent value="ar" className="space-y-6 pt-4">
                        <FormField control={form.control} name="title.ar" render={({ field }) => (
                            <FormItem><FormLabel>Title (AR)</FormLabel><FormControl><Input {...field} dir="rtl" /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="description.ar" render={({ field }) => (
                            <FormItem><FormLabel>Description (AR)</FormLabel><FormControl><Textarea {...field} dir="rtl" /></FormControl><FormMessage /></FormItem>
                        )}/>
                         <FormField control={form.control} name="buttonText.ar" render={({ field }) => (
                            <FormItem><FormLabel>Button Text (AR)</FormLabel><FormControl><Input {...field} dir="rtl" /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                    <TabsContent value="it" className="space-y-6 pt-4">
                        <FormField control={form.control} name="title.it" render={({ field }) => (
                            <FormItem><FormLabel>Title (IT)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="description.it" render={({ field }) => (
                            <FormItem><FormLabel>Description (IT)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                         <FormField control={form.control} name="buttonText.it" render={({ field }) => (
                            <FormItem><FormLabel>Button Text (IT)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                </Tabs>
                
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
