
'use client';

import React, { useTransition, useMemo, useState, useEffect } from 'react';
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
import { GalleryImage, Language, GalleryAlbum } from '@/lib/definitions';
import { saveDocument, getDocuments } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Image from 'next/image';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const getFormSchema = (locales: string[]) => z.object({
  title: createOptionalLocalizedStringSchema(locales),
  altText: createOptionalLocalizedStringSchema(locales),
  description: createOptionalLocalizedStringSchema(locales),
  albumId: z.string().optional().nullable(),
});

type ImageFormProps = {
  image: GalleryImage | null;
  languages: Language[];
  onFormSubmit: () => void;
};

const NONE_VALUE = "__none__";

export default function ImageForm({ image, languages, onFormSubmit }: ImageFormProps) {
  const [isPending, startTransition] = useTransition();
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [loading, setLoading] = useState(true);

  const locales = languages.map(l => l.code);
  const formSchema = getFormSchema(locales);
  type ImageFormValues = z.infer<typeof formSchema>;

  const emptyLocalized = useMemo(() => locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {}), [locales]);

  const form = useForm<ImageFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: image ? {
      title: image.title || emptyLocalized,
      altText: image.altText || emptyLocalized,
      description: image.description || emptyLocalized,
      albumId: image.albumId || '',
    } : {
      title: emptyLocalized,
      altText: emptyLocalized,
      description: emptyLocalized,
      albumId: '',
    },
  });

  useEffect(() => {
      const fetchAlbums = async () => {
          setLoading(true);
          const albumData = await getDocuments<GalleryAlbum>('gallery-albums');
          setAlbums(albumData);
          setLoading(false);
      };
      fetchAlbums();
  }, []);

  const processSubmit = (values: ImageFormValues) => {
    if (!image) return;
    startTransition(async () => {
        try {
            await saveDocument<GalleryImage>('gallery-images', {
                ...values,
                albumId: values.albumId === NONE_VALUE ? null : values.albumId,
            }, image.id);
            toast({
                title: "Success",
                description: `Image metadata has been updated.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save image metadata.`,
            });
        }
    });
  }
  
  const formatFileSize = (bytes: number | undefined) => {
    if (bytes === undefined) return 'N/A';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  if (!image) return null;

  return (
    <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-4">
            <h3 className="font-semibold text-lg">Image Preview</h3>
             <div className="relative aspect-video w-full rounded-md border bg-muted overflow-hidden p-2">
                <Image
                    src={image.thumbnailUrl || image.originalUrl}
                    alt={image.altText?.en || image.title?.en || "Image preview"}
                    fill
                    className="object-contain"
                />
            </div>
            <div className="space-y-1 text-xs text-muted-foreground">
                <p><strong>ID:</strong> {image.id}</p>
                <p><strong>Created:</strong> {image.createdAt ? new Date(image.createdAt).toLocaleString() : 'N/A'}</p>
                {image.width && image.height && <p><strong>Dimensions:</strong> {image.width} x {image.height}px</p>}
                {image.fileSize && <p><strong>File Size:</strong> {formatFileSize(image.fileSize)}</p>}
            </div>
        </div>
        <div className="md:col-span-2">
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
                            <Input placeholder={`Image title in ${lang.name}`} {...field} value={field.value || ''} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name={`altText.${lang.code}`}
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Alt Text ({lang.name})</FormLabel>
                            <FormControl>
                                <Input placeholder={`Descriptive alt text in ${lang.name}`} {...field} value={field.value || ''}/>
                            </FormControl>
                             <FormDescription>
                                Crucial for SEO and accessibility. Describe the image concisely.
                            </FormDescription>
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
                            <Textarea placeholder={`A short description of the image in ${lang.name}`} {...field} value={field.value || ''} rows={3}/>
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
                    name="albumId"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Album</FormLabel>
                        {loading ? <Skeleton className="h-10 w-full" /> : (
                        <Select onValueChange={field.onChange} value={field.value || NONE_VALUE}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Assign to an album (optional)" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value={NONE_VALUE}>- No Album -</SelectItem>
                                {albums.map(album => (
                                    <SelectItem key={album.id} value={album.id}>
                                    {album.title?.['en'] || album.id}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        )}
                        <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Metadata'}</Button>
            </form>
            </Form>
        </div>
    </div>
  );
}
