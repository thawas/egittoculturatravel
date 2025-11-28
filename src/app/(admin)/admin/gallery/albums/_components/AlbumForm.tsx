'use client';

import { useTransition, useMemo, useState, useEffect } from 'react';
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
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { GalleryAlbum, Language, Category } from '@/lib/definitions';
import { saveDocument, getCategoriesClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import React from 'react';

const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
).refine(data => Object.values(data).some(v => v && v.length > 0), {
  message: 'At least one language must have a title.',
  path: [locales[0] || 'en'],
});

const getFormSchema = (locales: string[]) => z.object({
  title: createOptionalLocalizedStringSchema(locales),
  description: z.object(
    locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
  ),
  categoryIds: z.array(z.string()).optional(),
});

type AlbumFormProps = {
  album?: GalleryAlbum | null;
  languages: Language[];
  onFormSubmit: () => void;
};

export default function AlbumForm({ album, languages, onFormSubmit }: AlbumFormProps) {
  const [isPending, startTransition] = useTransition();
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  
  const locales = useMemo(() => languages.map(l => l.code), [languages]);
  const formSchema = getFormSchema(locales);
  type AlbumFormValues = z.infer<typeof formSchema>;

  const emptyLocalized = useMemo(() => locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {}), [locales]);

  const form = useForm<AlbumFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: album ? {
      title: album.title || emptyLocalized,
      description: album.description || emptyLocalized,
      categoryIds: album.categoryIds || [],
    } : {
      title: emptyLocalized,
      description: emptyLocalized,
      categoryIds: [],
    },
  });

  useEffect(() => {
    const fetchCategories = async () => {
        setLoadingCategories(true);
        const cats = await getCategoriesClient();
        setAllCategories(cats);
        setLoadingCategories(false);
    }
    fetchCategories();
  }, []);

  const processSubmit = (values: AlbumFormValues) => {
    startTransition(async () => {
        try {
            await saveDocument<GalleryAlbum>('gallery-albums', values, album?.id);
            toast({
                title: "Success",
                description: `Album has been ${album ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save album.`,
            });
        }
    });
  }
  
    const { parentCategories, childCategoriesByParentId, rootCategories } = useMemo(() => {
    const parentCategories: Category[] = [];
    const childCategoriesByParentId: Record<string, Category[]> = {};
    const rootCategories: Category[] = [];

    allCategories.forEach(cat => {
      if (cat.parentId) {
        if (!childCategoriesByParentId[cat.parentId]) {
          childCategoriesByParentId[cat.parentId] = [];
        }
        childCategoriesByParentId[cat.parentId].push(cat);
      } else {
        rootCategories.push(cat);
      }
    });

    rootCategories.forEach(cat => {
      if (childCategoriesByParentId[cat.id]) {
        parentCategories.push(cat);
      }
    });
    
    parentCategories.sort((a,b) => (a.name?.['en'] || a.slug).localeCompare(b.name?.['en'] || b.slug));
    
    for (const parentId in childCategoriesByParentId) {
        childCategoriesByParentId[parentId].sort((a,b) => (a.name?.['en'] || a.slug).localeCompare(b.name?.['en'] || b.slug));
    }

    return { parentCategories, childCategoriesByParentId, rootCategories };
  }, [allCategories]);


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
                name={`title.${lang.code}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title ({lang.name})</FormLabel>
                    <FormControl>
                      <Input placeholder={`Album title in ${lang.name}`} {...field} value={field.value || ''} />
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
                      <Textarea placeholder={`A short description of the album in ${lang.name}`} {...field} value={field.value || ''} rows={4} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
          ))}
        </Tabs>
        
        <Card>
            <CardHeader>
                <CardTitle>Categories</CardTitle>
                <FormDescription>Assign this album to one or more categories.</FormDescription>
            </CardHeader>
            <CardContent>
                {loadingCategories ? <Skeleton className="h-24 w-full" /> : (
                    <FormField
                        control={form.control}
                        name="categoryIds"
                        render={() => (
                            <FormItem className="space-y-4">
                                {parentCategories.map((parentCat) => (
                                    <div key={parentCat.id}>
                                        <h3 className="font-semibold mb-2">{parentCat.name?.['en'] || parentCat.slug?.['en']}</h3>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 pl-4">
                                            {(childCategoriesByParentId[parentCat.id] || []).map(childCat => (
                                                <FormField
                                                    key={childCat.id}
                                                    control={form.control}
                                                    name="categoryIds"
                                                    render={({ field }) => (
                                                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                                            <FormControl>
                                                                <Checkbox
                                                                    checked={field.value?.includes(childCat.id)}
                                                                    onCheckedChange={(checked) => {
                                                                        return checked
                                                                            ? field.onChange([...(field.value || []), childCat.id])
                                                                            : field.onChange(
                                                                                field.value?.filter(
                                                                                    (value) => value !== childCat.id
                                                                                )
                                                                            );
                                                                    }}
                                                                />
                                                            </FormControl>
                                                            <FormLabel className="font-normal">{childCat.name?.['en'] || childCat.slug?.['en']}</FormLabel>
                                                        </FormItem>
                                                    )}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                {(parentCategories.length > 0 && rootCategories.filter(c => !childCategoriesByParentId[c.id]).length > 0) && <hr className="my-4" />}
                                <div>
                                    <h3 className="font-semibold mb-2">Other Categories</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2">
                                        {rootCategories.filter(c => !childCategoriesByParentId[c.id]).map(cat => (
                                            <FormField key={cat.id} control={form.control} name="categoryIds" render={({ field }) => (
                                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                                    <FormControl>
                                                        <Checkbox checked={field.value?.includes(cat.id)} onCheckedChange={(checked) => field.onChange(
                                                            checked ? [...(field.value || []), cat.id] : field.value?.filter(v => v !== cat.id)
                                                        )}/>
                                                    </FormControl>
                                                    <FormLabel className="font-normal">{cat.name?.['en'] || cat.slug?.['en']}</FormLabel>
                                                </FormItem>
                                            )} />
                                        ))}
                                    </div>
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                )}
            </CardContent>
        </Card>
        
        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Album'}</Button>
      </form>
    </Form>
  );
}
