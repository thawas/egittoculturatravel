
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { collection, doc } from "firebase/firestore";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Category, LocalizationSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { getTranslatableDefault } from "@/lib/utils";
import { useEffect, useMemo } from "react";

const translatableStringSchema = z.record(z.string()).refine(val => Object.values(val).some(v => v && v.length > 0), {
    message: "At least one language must have a name."
});

const categoryFormSchema = z.object({
  type: z.enum(["destination", "activity", "tripType", "difficulty"]),
  name: translatableStringSchema,
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

type CategoryFormProps = {
  categoryId?: string;
};

export default function CategoryForm({ categoryId }: CategoryFormProps) {
  const isEditing = !!categoryId;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const categoryRef = useMemoFirebase(() => categoryId ? doc(firestore, 'categories', categoryId) : null, [firestore, categoryId]);
  const { data: category, isLoading: isCategoryLoading } = useDoc<Category>(categoryRef);

  const settingsRef = useMemoFirebase(() => doc(firestore, 'localization', 'site'), [firestore]);
  const { data: settings, isLoading: areSettingsLoading } = useDoc<LocalizationSettings>(settingsRef);
  
  const languages = useMemo(() => settings?.languages || ['en'], [settings]);
  const defaultLanguage = useMemo(() => settings?.defaultLanguage || 'en', [settings]);


  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      type: "destination",
      name: getTranslatableDefault(undefined, languages, defaultLanguage),
    },
  });

  useEffect(() => {
    if (category && languages.length > 0) {
      form.reset({
        type: category.type,
        name: getTranslatableDefault(category.name, languages, defaultLanguage),
      });
    }
  }, [category, languages, defaultLanguage, form]);


  const { isSubmitting } = form.formState;

  async function onSubmit(values: CategoryFormValues) {
    try {
      const { ...data } = values;

      const processedData: any = { ...data };
      Object.keys(processedData).forEach(keyStr => {
          const key = keyStr as keyof typeof processedData;
          const value = processedData[key];
          if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
              const translatableValue = value as Record<string, string>;
              for (const lang in translatableValue) {
                  if (translatableValue[lang] === '' && lang !== defaultLanguage) {
                     translatableValue[lang] = translatableValue[defaultLanguage];
                  }
              }
          }
      });
      
      if (isEditing && categoryId) {
        const categoryRef = doc(firestore, "categories", categoryId);
        setDocumentNonBlocking(categoryRef, processedData, { merge: true });
      } else {
        addDocumentNonBlocking(collection(firestore, "categories"), processedData);
      }

      toast({
        title: "Success!",
        description: `Category successfully ${isEditing ? 'updated' : 'created'}!`,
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

  if (isCategoryLoading || areSettingsLoading) {
    return <div className="flex items-center justify-center h-48"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (isEditing && !category) {
      return <p>Category not found.</p>
  }

  return (
    <Form {...form}>
       <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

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
