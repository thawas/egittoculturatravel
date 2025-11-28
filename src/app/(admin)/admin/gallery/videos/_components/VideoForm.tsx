'use client';

import { useTransition, useMemo, useState, useEffect, useCallback } from 'react';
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
import { GalleryVideo, Language, GalleryAlbum, Category } from '@/lib/definitions';
import { saveDocument, getCategoriesClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Image from 'next/image';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { debounce } from 'lodash';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import React from 'react';

const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const getFormSchema = (locales: string[]) => z.object({
  title: createOptionalLocalizedStringSchema(locales).refine(data => Object.values(data).some(v => v && v.length > 0), {
    message: 'At least one language must have a title.',
    path: [locales[0] || 'en'],
  }),
  description: createOptionalLocalizedStringSchema(locales),
  youtubeUrl: z.string().url().or(z.literal('')).optional(),
  videoUrl: z.string().url().or(z.literal('')).optional(),
  thumbnailUrl: z.string().url().or(z.literal('')).optional(),
  albumId: z.string().optional().nullable(),
  categoryIds: z.array(z.string()).optional(),
}).refine(data => data.youtubeUrl || data.videoUrl, {
  message: "Either a YouTube URL or a direct video URL is required.",
  path: ["youtubeUrl"], // Show error on the first field
});


type VideoFormProps = {
  video?: GalleryVideo | null;
  albums: GalleryAlbum[];
  languages: Language[];
  onFormSubmit: () => void;
};

const NONE_VALUE = "__none__";

function getYouTubeVideoId(url: string) {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

export default function VideoForm({ video, albums, languages, onFormSubmit }: VideoFormProps) {
  const [isPending, startTransition] = useTransition();
  const [thumbnailPreview, setThumbnailPreview] = useState(video?.thumbnailUrl || '');
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  const locales = useMemo(() => languages.map(l => l.code), [languages]);
  const formSchema = getFormSchema(locales);
  type VideoFormValues = z.infer<typeof formSchema>;

  const emptyLocalized = useMemo(() => locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {}), [locales]);

  const form = useForm<VideoFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: video ? {
      title: video.title || emptyLocalized,
      description: video.description || emptyLocalized,
      youtubeUrl: video.youtubeUrl || '',
      videoUrl: video.videoUrl || '',
      thumbnailUrl: video.thumbnailUrl || '',
      albumId: video.albumId || '',
      categoryIds: video.categoryIds || [],
    } : {
      title: emptyLocalized,
      description: emptyLocalized,
      youtubeUrl: '',
      videoUrl: '',
      thumbnailUrl: '',
      albumId: '',
      categoryIds: [],
    },
  });

  useEffect(() => {
    const fetchCategories = async () => {
        setLoading(true);
        const cats = await getCategoriesClient();
        setAllCategories(cats);
        setLoading(false);
    }
    fetchCategories();
  }, []);
  
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedFetchThumbnail = useCallback(
    debounce((url: string) => {
        const videoId = getYouTubeVideoId(url);
        if (videoId) {
            const thumbUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
            form.setValue('thumbnailUrl', thumbUrl, { shouldValidate: true });
            setThumbnailPreview(thumbUrl);
        }
    }, 500),
    [form]
  );

  const youtubeUrl = form.watch('youtubeUrl');

  useEffect(() => {
    if(youtubeUrl) {
      debouncedFetchThumbnail(youtubeUrl);
    }
  }, [youtubeUrl, debouncedFetchThumbnail]);

  const processSubmit = (values: VideoFormValues) => {
    startTransition(async () => {
        try {
            await saveDocument<GalleryVideo>('gallery-videos', {
                ...values,
                albumId: values.albumId === NONE_VALUE ? null : values.albumId,
            }, video?.id);
            toast({
                title: "Success",
                description: `Video has been ${video ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save video.`,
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
    return { parentCategories, childCategoriesByParentId, rootCategories };
  }, [allCategories]);
  
  return (
    <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-4">
            <h3 className="font-semibold text-lg">Thumbnail Preview</h3>
            <div className="relative aspect-video w-full rounded-md border bg-muted overflow-hidden p-2">
            {thumbnailPreview ? (
                <Image
                    src={thumbnailPreview}
                    alt={form.getValues('title.en') || "Thumbnail preview"}
                    fill
                    className="object-contain"
                />
            ) : (
                <div className="h-full w-full flex items-center justify-center text-muted-foreground text-sm">
                    No thumbnail
                </div>
            )}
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
                                <Input placeholder={`Video title in ${lang.name}`} {...field} value={field.value || ''} />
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
                                <Textarea placeholder={`A short description in ${lang.name}`} {...field} value={field.value || ''} rows={3}/>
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
                    name="youtubeUrl"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>YouTube URL</FormLabel>
                            <FormControl>
                                <Input placeholder="https://www.youtube.com/watch?v=..." {...field} value={field.value || ''}/>
                            </FormControl>
                            <FormDescription>Pasting a YouTube URL here will auto-generate the thumbnail.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                
                 <FormField
                    control={form.control}
                    name="videoUrl"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Direct Video URL</FormLabel>
                            <FormControl>
                                <Input placeholder="https://example.com/video.mp4" {...field} value={field.value || ''}/>
                            </FormControl>
                             <FormDescription>Use this for self-hosted videos. You'll need to provide a thumbnail URL below.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="thumbnailUrl"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Thumbnail URL</FormLabel>
                            <FormControl>
                                <Input placeholder="https://example.com/image.jpg" {...field} value={field.value || ''} onChange={(e) => { field.onChange(e); setThumbnailPreview(e.target.value); }} />
                            </FormControl>
                             <FormDescription>Manually set a thumbnail. Overwrites YouTube-generated one.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                 <FormField
                    control={form.control}
                    name="albumId"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Album</FormLabel>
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
                        <FormMessage />
                        </FormItem>
                    )}
                />

                 <Card>
                  <CardHeader>
                    <CardTitle>Categories</CardTitle>
                    <FormDescription>Assign this video to relevant categories.</FormDescription>
                  </CardHeader>
                  <CardContent>
                      {loading ? <Skeleton className="h-24 w-full" /> : (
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
                                                      <FormField key={childCat.id} control={form.control} name="categoryIds"
                                                          render={({ field }) => (
                                                              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                                                  <FormControl>
                                                                      <Checkbox checked={field.value?.includes(childCat.id)} onCheckedChange={(checked) => field.onChange(
                                                                            checked ? [...(field.value || []), childCat.id] : field.value?.filter(v => v !== childCat.id)
                                                                      )}/>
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

                <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Video'}</Button>
            </form>
            </Form>
        </div>
    </div>
  );
}
