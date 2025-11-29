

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
import { Category, Language } from '@/lib/definitions';
import { saveCategoryClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import SingleImageSelector from '../../tours/_components/SingleImageSelector';

const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);
const createRequiredLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().min(1, 'This field is required') }), {})
);

const getFormSchema = (locales: string[]) => z.object({
  name: createRequiredLocalizedStringSchema(locales),
  slug: createRequiredLocalizedStringSchema(locales),
  description: createOptionalLocalizedStringSchema(locales),
  imageUrl: z.string().url().or(z.literal('')).optional(),
  parentId: z.string().optional().nullable(),
});

type CategoryFormProps = {
  category?: Category | null;
  allCategories: Category[];
  languages: Language[];
  onFormSubmit: () => void;
};

const NONE_VALUE = "__none__";

function slugify(text: string): string {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-') // Replace spaces with -
        .replace(/[^\w\-]+/g, '') // Remove all non-word chars
        .replace(/\-\-+/g, '-') // Replace multiple - with single -
        .substring(0, 75); // Truncate to 75 chars
}

export default function CategoryForm({ category, allCategories, languages, onFormSubmit }: CategoryFormProps) {
  const [isPending, startTransition] = useTransition();
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState<{ [key: string]: boolean }>(
    languages.reduce((acc, lang) => ({ ...acc, [lang.code]: !!category?.slug?.[lang.code] }), {})
  );

  const locales = languages.map(l => l.code);
  const formSchema = getFormSchema(locales);
  type CategoryFormValues = z.infer<typeof formSchema>;

  useEffect(() => {
    setLoading(true);
    // Potential parents are any category that is not the current category itself.
    const potentialParents = allCategories.filter(
      c => c.id !== category?.id
    );
    setParentCategories(potentialParents);
    setLoading(false);
  }, [category, allCategories]);

  const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

  const defaultValues: Partial<CategoryFormValues> = category ? {
    name: category.name || emptyLocalized,
    slug: category.slug || emptyLocalized,
    description: category.description || emptyLocalized,
    imageUrl: category.imageUrl || '',
    parentId: category.parentId || '',
  } : {
    name: emptyLocalized,
    slug: emptyLocalized,
    description: emptyLocalized,
    imageUrl: '',
    parentId: '',
  };

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  useEffect(() => {
    form.reset(defaultValues);
    setIsSlugManuallyEdited(languages.reduce((acc, lang) => ({ ...acc, [lang.code]: !!category?.slug?.[lang.code] }), {}));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, form]);

  const watchedNames = form.watch('name');
  useEffect(() => {
    languages.forEach(lang => {
        const name = watchedNames?.[lang.code];
        if (name && !isSlugManuallyEdited[lang.code]) {
            form.setValue(`slug.${lang.code}`, slugify(name), { shouldValidate: true });
        }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedNames, isSlugManuallyEdited, form]);

  const processSubmit = (values: CategoryFormValues) => {
    startTransition(async () => {
        try {
            await saveCategoryClient({
                ...values,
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
    const group = (cat.slug?.['en'] || 'uncategorized').split('-')[0];
    if (!acc[group]) {
        acc[group] = [];
    }
    acc[group].push(cat);
    return acc;
  }, {} as Record<string, Category[]>);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
        <Tabs defaultValue={languages[0]?.code || 'en'} className="w-full">
          <TabsList>
            {languages.map(lang => (
              <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
            ))}
          </TabsList>
          {languages.map(lang => (
            <TabsContent key={lang.code} value={lang.code} className="pt-4 space-y-4">
              <FormField
                control={form.control}
                name={`name.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name ({lang.name})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Category name in ${lang.name}`} {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`slug.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug ({lang.name})</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={`category-slug-in-${lang.name}`} 
                        {...field}
                        value={field.value || ''}
                        onChange={(e) => {
                          setIsSlugManuallyEdited(prev => ({...prev, [lang.code]: true}));
                          field.onChange(e);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name={`description.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description ({lang.name})</FormLabel>
                    <FormControl>
                      <Textarea placeholder={`Category description in ${lang.name}`} {...field} value={field.value || ''} rows={5} />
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
            name="imageUrl"
            render={({ field }) => (
                <SingleImageSelector 
                    label="Category Image"
                    value={field.value || ''}
                    onChange={url => field.onChange(url)}
                />
            )}
        />

        <FormField
          control={form.control}
          name="parentId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Parent Category</FormLabel>
              {loading ? <Skeleton className="h-10 w-full" /> : (
              <Select onValueChange={field.onChange} value={field.value || NONE_VALUE}>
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
                            <SelectItem key={parent.id} value={parent.id} disabled={!!parent.parentId}>
                                {parent.parentId ? `  ${parent.name?.['en'] || parent.slug?.['en']}` : parent.name?.['en'] || parent.slug?.['en']}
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
