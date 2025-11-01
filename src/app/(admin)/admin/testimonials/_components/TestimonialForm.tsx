
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { collection, doc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Testimonial, TranslatableString } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";

const translatableStringSchema = z.object({
  en: z.string().min(2, "English value is required."),
  ar: z.string().optional(),
  it: z.string().optional(),
});

const testimonialFormSchema = z.object({
  id: z.string().optional(),
  authorName: translatableStringSchema,
  quote: translatableStringSchema,
  isVisible: z.boolean().default(true),
});

type TestimonialFormValues = z.infer<typeof testimonialFormSchema>;

function isTranslatable(value: any): value is TranslatableString {
    return typeof value === 'object' && value !== null && ('en' in value || 'ar' in value || 'it' in value);
}

function getTranslatableDefault(field: string | TranslatableString | undefined): TranslatableString {
    if (isTranslatable(field)) {
        return { en: field.en || '', ar: field.ar || '', it: field.it || '' };
    }
    return { en: typeof field === 'string' ? field : '', ar: '', it: '' };
}

type TestimonialFormProps = {
  testimonial?: Testimonial | null;
};

export default function TestimonialForm({ testimonial }: TestimonialFormProps) {
  const isEditing = !!testimonial;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const form = useForm<TestimonialFormValues>({
    resolver: zodResolver(testimonialFormSchema),
    defaultValues: {
      id: testimonial?.id || undefined,
      authorName: getTranslatableDefault(testimonial?.authorName),
      quote: getTranslatableDefault(testimonial?.quote),
      isVisible: testimonial?.isVisible ?? true,
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: TestimonialFormValues) {
    try {
      const { id, ...data } = values;
      
      if (id) {
        const testimonialRef = doc(firestore, "testimonials", id);
        setDocumentNonBlocking(testimonialRef, data, { merge: true });
      } else {
        addDocumentNonBlocking(collection(firestore, "testimonials"), data);
      }

      toast({
        title: "Success!",
        description: `Testimonial successfully ${id ? 'updated' : 'created'}!`,
      });

      router.push("/admin/testimonials");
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
        {isEditing && testimonial?.id && <input type="hidden" value={testimonial.id} {...form.register("id")} />}

        <Card>
            <CardHeader>
                <CardTitle>Testimonial Details</CardTitle>
                <CardDescription>Fill in the details for this testimonial.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
                <Tabs defaultValue="en" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="en">English</TabsTrigger>
                        <TabsTrigger value="ar">Arabic</TabsTrigger>
                        <TabsTrigger value="it">Italian</TabsTrigger>
                    </TabsList>
                    <TabsContent value="en" className="space-y-6 pt-4">
                        <FormField control={form.control} name="authorName.en" render={({ field }) => (
                            <FormItem><FormLabel>Author Name (EN)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="quote.en" render={({ field }) => (
                            <FormItem><FormLabel>Quote (EN)</FormLabel><FormControl><Textarea {...field} className="min-h-[150px]" /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                    <TabsContent value="ar" className="space-y-6 pt-4">
                        <FormField control={form.control} name="authorName.ar" render={({ field }) => (
                            <FormItem><FormLabel>Author Name (AR)</FormLabel><FormControl><Input {...field} dir="rtl" /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="quote.ar" render={({ field }) => (
                            <FormItem><FormLabel>Quote (AR)</FormLabel><FormControl><Textarea {...field} className="min-h-[150px]" dir="rtl" /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                    <TabsContent value="it" className="space-y-6 pt-4">
                        <FormField control={form.control} name="authorName.it" render={({ field }) => (
                            <FormItem><FormLabel>Author Name (IT)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="quote.it" render={({ field }) => (
                            <FormItem><FormLabel>Quote (IT)</FormLabel><FormControl><Textarea {...field} className="min-h-[150px]" /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </TabsContent>
                </Tabs>
                <FormField
                    control={form.control}
                    name="isVisible"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                    Visible on Homepage
                                </FormLabel>
                                <FormDescription>
                                    Show this testimonial on the public website.
                                </FormDescription>
                            </div>
                            <FormControl>
                                <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                />
                            </FormControl>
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
                isEditing ? "Update Testimonial" : "Create Testimonial"
              )}
            </Button>
        </div>
      </form>
    </Form>
  );
}
