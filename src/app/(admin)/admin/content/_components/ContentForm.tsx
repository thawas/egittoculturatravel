
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { collection, doc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Content as ContentType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Loader2 } from "lucide-react";

const contentFormSchema = z.object({
  id: z.string().optional(),
  type: z.string().min(2, "Content key/type is required.").regex(/^[a-z0-9-]+$/, "Key can only contain lowercase letters, numbers, and hyphens."),
  value: z.string().min(1, "Content value is required."),
});

type ContentFormValues = z.infer<typeof contentFormSchema>;

type ContentFormProps = {
  content?: ContentType | null;
};

export default function ContentForm({ content: contentData }: ContentFormProps) {
  const isEditing = !!contentData;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const form = useForm<ContentFormValues>({
    resolver: zodResolver(contentFormSchema),
    defaultValues: {
      id: contentData?.id || undefined,
      type: contentData?.type || "",
      value: contentData?.value || "",
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: ContentFormValues) {
    try {
      const { id, ...data } = values;
      
      if (id) {
        const contentRef = doc(firestore, "content", id);
        setDocumentNonBlocking(contentRef, data, { merge: true });
      } else {
        // For new content, the ID will be the 'type'
        const contentRef = doc(firestore, "content", data.type);
        setDocumentNonBlocking(contentRef, data);
      }

      toast({
        title: "Success!",
        description: `Content successfully ${isEditing ? 'updated' : 'created'}!`,
      });

      router.push("/admin/content");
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
        {isEditing && contentData?.id && <input type="hidden" value={contentData.id} {...form.register("id")} />}

        <Card>
            <CardHeader>
                <CardTitle>Content Details</CardTitle>
                <CardDescription>
                    {isEditing 
                        ? `Editing the content for the key: "${contentData?.type}"` 
                        : "Create a new content block for your website."
                    }
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
                 <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Content Key (Identifier)</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g., about-us-mission" disabled={isEditing} />
                            </FormControl>
                            <FormDescription>A unique key to identify this content. Cannot be changed after creation.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="value"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Content Value</FormLabel>
                            <FormControl>
                                <Textarea {...field} placeholder="Enter the text or image URL here..." className="min-h-[250px]" />
                            </FormControl>
                            <FormDescription>The actual content to be displayed. Can be plain text, HTML, or an image URL.</FormDescription>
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
                isEditing ? "Update Content" : "Create Content"
              )}
            </Button>
        </div>
      </form>
    </Form>
  );
}
