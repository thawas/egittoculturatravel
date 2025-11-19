
'use client';

import { useTransition } from 'react';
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

const localizedStringSchema = z.string().min(1, 'This field is required');

const formSchema = z.object({
  name: z.object(i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: localizedStringSchema }), {})),
  slug: z.string().min(1, 'Slug is required.'),
});

type CategoryFormValues = z.infer<typeof formSchema>;

type CategoryFormProps = {
  category?: Category | null;
  onFormSubmit: () => void;
};

export default function CategoryForm({ category, onFormSubmit }: CategoryFormProps) {
  const [isPending, startTransition] = useTransition();
  const emptyNames = i18n.locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

  const defaultValues: CategoryFormValues = category ? {
    name: category.name || emptyNames,
    slug: category.slug,
  } : {
    name: emptyNames,
    slug: '',
  };

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const processSubmit = (values: CategoryFormValues) => {
    startTransition(async () => {
        const formData = new FormData();
        Object.entries(values.name).forEach(([lang, value]) => {
            formData.append(`name.${lang}`, value);
        });
        formData.append('slug', values.slug);
        
        try {
            await saveCategory(formData, category?.id);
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
        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Category'}</Button>
      </form>
    </Form>
  );
}
