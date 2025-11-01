
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { collection, doc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Testimonial } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Loader2 } from "lucide-react";

const testimonialFormSchema = z.object({
  id: z.string().optional(),
  authorName: z.string().min(2, "Author name is required."),
  quote: z.string().min(10, "Quote must be at least 10 characters."),
  isVisible: z.boolean().default(true),
});

type TestimonialFormValues = z.infer<typeof testimonialFormSchema>;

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
      authorName: testimonial?.authorName || "",
      quote: testimonial?.quote || "",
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
                 <FormField
                    control={form.control}
                    name="authorName"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Author Name</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g., Jane Doe" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="quote"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Quote</FormLabel>
                            <FormControl>
                                <Textarea {...field} placeholder="The customer's feedback..." className="min-h-[150px]" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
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
