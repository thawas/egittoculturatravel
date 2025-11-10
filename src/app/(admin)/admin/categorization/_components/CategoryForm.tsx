
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { collection, doc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Category, TranslatableString } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

const translatableStringSchema = z.record(z.string()).refine(val => Object.values(val).some(v => v && v.length > 0), {
    message: "At least one language must have a name."
});

const categoryFormSchema = z.object({
  id: z.string().optional(),
  type: z.enum(["destination", "activity", "tripType", "difficulty"]),
  name: translatableStringSchema,
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

function isTranslatable(value: any): value is TranslatableString {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getTranslatableDefault(field: string | TranslatableString | undefined, languages: string[]): Record<string, string> {
    const defaultObj: Record<string, string> = {};
    languages.forEach(lang => {
        defaultObj[lang] = '';
    });

    if (isTranslatable(field)) {
        return { ...defaultObj, ...field };
    }
    if (typeof field === 'string') {
        const defaultLang = languages[0] || 'en';
        return { ...defaultObj, [defaultLang]: field };
    }
    return defaultObj;
}

type CategoryFormProps = {
  category?: Category | null;
  languages: string[];
  defaultLanguage: string;
};

export default function CategoryForm({ category, languages, defaultLanguage }: CategoryFormProps) {
  const isEditing = !!category;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      id: category?.id || undefined,
      type: category?.type || "destination",
      name: getTranslatableDefault(category?.name, languages),
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: CategoryFormValues) {
    try {
      const { id, ...data } = values;

      const processedData = { ...data };
      Object.keys(processedData).forEach(keyStr => {
          const key = keyStr as keyof typeof processedData;
          const value = processedData[key];
          if (isTranslatable(value)) {
              const translatableValue = value as Record<string, string>;
              for (const lang in translatableValue) {
                  if (translatableValue[lang] === '' && lang !== defaultLanguage) {
                     translatableValue[lang] = translatableValue[defaultLanguage];
                  }
              }
          }
      });
      
      if (id) {
        const categoryRef = doc(firestore, "categories", id);
        setDocumentNonBlocking(categoryRef, processedData, { merge: true });
      } else {
        addDocumentNonBlocking(collection(firestore, "categories"), processedData);
      }

      toast({
        title: "Success!",
        description: `Category successfully ${id ? 'updated' : 'created'}!`,
      });

      router.push("/admin/categorization");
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
        {isEditing && category?.id && <input type="hidden" value={category.id} {...form.register("id")} />}

        <Card>
            <CardHeader>
                <CardTitle>Category Details</CardTitle>
                <CardDescription>Fill in the details for this category.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
                <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Category Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a category type" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="destination">Destination</SelectItem>
                                    <SelectItem value="activity">Activity</SelectItem>
                                    <SelectItem value="tripType">Trip Type</SelectItem>
                                    <SelectItem value="difficulty">Difficulty</SelectItem>
                                </SelectContent>
                            </Select>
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
                            <FormField control={form.control} name={`name.${lang}`} render={({ field }) => (
                                <FormItem><FormLabel>Name ({lang.toUpperCase()})</FormLabel><FormControl><Input {...field} dir={lang === 'ar' ? 'rtl' : 'ltr'} /></FormControl><FormMessage /></FormItem>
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
                isEditing ? "Update Category" : "Create Category"
              )}
            </Button>
        </div>
      </form>
    </Form>
  );
}

    