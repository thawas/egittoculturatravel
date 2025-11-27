
'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';

import { Locale } from '@/i18n-config';
import { getDictionary } from '@/lib/get-dictionary';
import { getHomePageDataClient } from '@/lib/client-data';
import { Post, SiteSettings, Slider as SliderDef, Tour } from '@/lib/definitions';

import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/Slider';
import FeaturedTours from './_components/FeaturedTours';
import { DictionaryProvider, useDictionary } from '@/context/DictionaryContext';

// --- Helper Components from previous ClientHomePage.tsx ---

function HomePageSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-[70vh] w-full" />
      <div className="container mx-auto py-12 px-4 space-y-4">
        <Skeleton className="h-8 w-1/4 mx-auto" />
        <Skeleton className="h-6 w-1/2 mx-auto" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-4">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    </div>
  );
}


const DiscoverEgypt = ({ posts, dictionary, lang }: { posts: Post[], dictionary: any, lang: Locale }) => {
    if (!posts || posts.length === 0) return null;
    return (
        <div className="py-16 bg-gray-50">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl font-bold text-center mb-2">{dictionary.home.discover.title}</h2>
                <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10">{dictionary.home.discover.description}</p>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {posts.map(post => {
                        const title = post.title?.[lang] || post.title?.['en'] || '';
                        const content = post.content?.[lang] || post.content?.['en'] || '';
                        const slug = post.slug?.[lang] || post.slug?.['en'];

                        if (!slug) return null;
                        
                        return (
                        <Card key={post.id} className="overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300">
                            <Link href={`/${lang}/blog/${slug}`}>
                                <div className="relative h-56 w-full">
                                     <Image src={post.imageUrl ? post.imageUrl : `https://picsum.photos/seed/${post.id}/600/400`} alt={title || ''} fill className="object-cover" />
                                     <div className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs font-semibold px-2 py-1 rounded">
                                        {new Date(post.createdAt || Date.now()).toLocaleDateString(lang || 'en', { year: 'numeric', month: 'short', day: 'numeric' })}
                                     </div>
                                </div>
                                <CardContent className="p-6">
                                    <h3 className="font-bold text-lg mb-2">{title}</h3>
                                    <p className="text-muted-foreground text-sm mb-4 line-clamp-3">{content}</p>
                                     <div className="flex items-center text-primary font-semibold text-sm">
                                        <span>{dictionary.home.discover.read_more}</span>
                                    </div>
                                </CardContent>
                             </Link>
                        </Card>
                    )})}
                 </div>
                  <div className="text-center mt-12">
                        <Button asChild variant="outline" size="lg">
                            <Link href={`/${lang}/blog`}>{dictionary.home.discover.view_all_button}</Link>
                        </Button>
                    </div>
            </div>
        </div>
    )
}


// --- Main Page Component ---
export default function HomePage() {
  const params = useParams();
  const lang = params.lang as Locale;
  
  const [dictionary, setDictionary] = useState<any>(null);
  const [data, setData] = useState<{
    sliders: SliderDef[];
    tours: Tour[];
    posts: Post[];
    settings: SiteSettings | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!lang) return;

    const fetchAllData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [dict, homePageData] = await Promise.all([
          getDictionary(lang),
          getHomePageDataClient(),
        ]);
        setDictionary(dict);
        setData(homePageData);
      } catch (err) {
        console.error("Error fetching homepage data:", err);
        setError("Failed to load page content. Please try refreshing.");
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [lang]);

  if (loading || !data || !dictionary) {
    return <HomePageSkeleton />;
  }
  
  if (error) {
      return <div className="container mx-auto py-12 px-4 text-center text-destructive">{error}</div>;
  }

  const { sliders, tours, posts, settings } = data;
  const publishedSliders = sliders.filter(s => s.isPublished);

  return (
    <DictionaryProvider dictionary={dictionary}>
      <Slider dictionary={dictionary} lang={lang} sliders={publishedSliders} loading={loading} />
      <div className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-2">
            {dictionary.home.featured_tours.title}
          </h2>
          <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10">
            {dictionary.home.featured_tours.description}
          </p>
          <FeaturedTours
            tours={tours.slice(0, 3)}
            dictionary={dictionary}
            lang={lang}
          />
          <div className="text-center mt-12">
            <Button asChild variant="outline" size="lg">
              <Link href={`/${lang}/tours`}>
                {dictionary.home.featured_tours.view_all_button}
              </Link>
            </Button>
          </div>
        </div>
      </div>
      <DiscoverEgypt
        posts={posts.slice(0, 3)}
        dictionary={dictionary}
        lang={lang}
      />
    </DictionaryProvider>
  );
}

    