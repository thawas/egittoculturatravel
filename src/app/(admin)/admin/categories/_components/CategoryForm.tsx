
'use client';

import React, { useTransition, useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Category } from '@/lib/definitions';
import { i18n } from '@/i18n-config';
import { saveCategory } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getCategories } from '@/lib/data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

const localizedStringSchema = z.string().min(1, 'This field is required');

const formSchema = z.object({
  name: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: localizedStringSchema }), {})),
  slug: z.string().min(1, 'Slug is required.'),
  parentId: z.string().optional(),
});

type CategoryFormValues = z.infer<typeof formSchema>;

type CategoryFormProps = {
  category?: Category | null;
  onFormSubmit: () => void;
};

const NONE_VALUE = "__none__";

export default function CategoryForm({ category, onFormSubmit }: CategoryFormProps) {
  const [isPending, startTransition] = useTransition();
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCategories() {
      setLoading(true);
      const allCategories = await getCategories();
      // Filter out the current category if editing, and any categories that are children
      const potentialParents = allCategories.filter(
        c => (!c.parentId) && c.id !== category?.id
      );
      setParentCategories(potentialParents);
      setLoading(false);
    }
    loadCategories();
  }, [category]);


  const emptyNames = i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

  const defaultValues: Partial<CategoryFormValues> = category ? {
    name: category.name || emptyNames,
    slug: category.slug,
    parentId: category.parentId || '',
  } : {
    name: emptyNames,
    slug: '',
    parentId: '',
  };

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const processSubmit = (values: CategoryFormValues) => {
    startTransition(async () => {
        try {
            await saveCategory({
                name: values.name,
                slug: values.slug,
                parentId: values.parentId === NONE_VALUE ? null : values.parentId,
            }, category?.id);
            toast({
                title: "Success",
                description: `Category has been ${category ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save category.`,
            });
        }
    });
  }
  
  const groupedParentCategories = parentCategories.reduce((acc, cat) => {
    const type = (cat.slug || 'uncategorized').split('-')[0];
    if (!acc[type]) {
        acc[type] = [];
    }
    acc[type].push(cat);
    return acc;
  }, {} as Record<string, Category[]>);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
        <Tabs defaultValue={i18n.defaultLocale} className="w-full">
          <TabsList>
            {i18n.locales.map(lang => (
              <TabsTrigger key={lang} value={lang}>{lang.toUpperCase()}</TabsTrigger>
            ))}
          </TabsList>
          {i18n.locales.map(lang => (
            <TabsContent key={lang} value={lang}>
              <FormField
                control={form.control}
                name={`name.${lang}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name ({lang.toUpperCase()})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Category name in ${lang}`} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
          ))}
        </Tabs>
        <FormField
          control={form.control}
          name='slug'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Slug</FormLabel>
              <FormControl>
                <Input placeholder='e.g., activity-culinary' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="parentId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Parent Category</FormLabel>
              {loading ? <Skeleton className="h-10 w-full" /> : (
              <Select onValueChange={field.onChange} defaultValue={field.value || NONE_VALUE}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a parent category (optional)" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value={NONE_VALUE}>- None (Root Category) -</SelectItem>
                  {Object.entries(groupedParentCategories).map(([group, categories]) => (
                    <React.Fragment key={group}>
                        <FormLabel className="px-2 py-1.5 text-sm font-semibold capitalize">{group}</FormLabel>
                        {categories.map(parent => (
                            <SelectItem key={parent.id} value={parent.id}>
                            {parent.name?.['en'] || parent.slug}
                            </SelectItem>
                        ))}
                    </React.Fragment>
                  ))}
                </SelectContent>
              </Select>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Category'}</Button>
      </form>
    </Form>
  );
}
