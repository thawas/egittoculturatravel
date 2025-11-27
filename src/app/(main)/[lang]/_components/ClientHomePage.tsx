
'use client';
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { Locale } from "@/i18n-config";
import { Post, SiteSettings, Slider as SliderDef, Tour } from "@/lib/definitions";
import { Button } from "@/components/ui/button";
import { Bot } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/Slider";
import { useState, useTransition, useEffect } from "react";
import Link from "next/link";
import FeaturedTours from "./FeaturedTours";
import { useRouter } from 'next/navigation';
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { getHomePageDataClient } from "@/lib/client-data";

const DreamTripAI = ({ dictionary, lang, settings }: { dictionary: any, lang: Locale, settings: SiteSettings | null }) => {
    const router = useRouter();
    const [prompt, setPrompt] = useState('');
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!prompt.trim()) {
            toast({
                variant: 'destructive',
                title: 'Prompt is empty',
                description: 'Please describe your dream trip.'
            });
            return;
        }
        startTransition(() => {
            const params = new URLSearchParams({ q: prompt });
            router.push(`/${lang}/trip-planner?${params.toString()}`);
        });
    };
    
    const aiTripTitle = settings?.aiTripTitle?.[lang] || settings?.aiTripTitle?.['en'] || dictionary.home.ai_trip.title;
    const aiTripDescription = settings?.aiTripDescription?.[lang] || settings?.aiTripDescription?.['en'] || dictionary.home.ai_trip.description;


    return (
    <div className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                    <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                        <Bot className="h-8 w-8 text-primary" />
                        {aiTripTitle}
                    </h2>
                    <div className="w-16 h-1 bg-accent mb-6"></div>
                    <p className="text-muted-foreground mb-8">{aiTripDescription}</p>
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <Textarea 
                            placeholder={dictionary.home.ai_trip.placeholder} 
                            rows={4} 
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                        />
                        <Button type="submit" size="lg" className="w-full" disabled={isPending}>
                            {isPending ? 'Generating...' : dictionary.home.ai_trip.cta_button}
                        </Button>
                    </form>
                </div>
                 <div className="relative h-80 md:h-96">
                    {settings?.aiTripImageUrl ? (
                        <Image
                            src={settings.aiTripImageUrl}
                            alt="AI helping plan a trip"
                            fill
                            className="object-cover"
                            data-ai-hint="robot planning travel"
                        />
                    ) : (
                        <div className="flex items-center justify-center w-full h-full bg-muted rounded-lg">
                           <Bot className="w-24 h-24 text-muted-foreground" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    </div>
)};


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
                                     <Image src={post.imageUrl || `https://picsum.photos/seed/${post.id}/600/400`} alt={title || ''} fill className="object-cover" />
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

export default function ClientHomePage({
  dictionary,
  lang,
}: {
  dictionary: any;
  lang: Locale;
}) {
  const [data, setData] = useState<{
    sliders: SliderDef[];
    tours: Tour[];
    posts: Post[];
    settings: SiteSettings | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  useEffect(() => {
    const fetchData = async () => {
      console.log('DEBUG: [ClientHomePage] Starting to fetch data...');
      setLoading(true);
      setError(null);
      try {
        const homePageData = await getHomePageDataClient();
        console.log('DEBUG: [ClientHomePage] Received data:', JSON.stringify(homePageData, null, 2));
        setData(homePageData);
      } catch (e) {
          console.error('DEBUG: [ClientHomePage] Error fetching data:', e);
          setError((e as Error).message || 'An unknown error occurred');
      } finally {
        console.log('DEBUG: [ClientHomePage] Finished fetching data.');
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
        <div>
            <div className="fixed top-20 left-4 bg-yellow-300 text-black p-4 rounded-lg shadow-lg z-50">
                <h3 className="font-bold">DEBUG MODE</h3>
                <p>Status: Loading data...</p>
            </div>
            <HomePageSkeleton />
        </div>
    );
  }

  if (error) {
    return (
         <div className="fixed top-20 left-4 bg-red-500 text-white p-4 rounded-lg shadow-lg z-50 w-1/2">
            <h3 className="font-bold">DEBUG MODE: ERROR</h3>
            <p>An error occurred while fetching data:</p>
            <pre className="mt-2 text-xs bg-red-700 p-2 rounded whitespace-pre-wrap">{error}</pre>
        </div>
    );
  }
  
   if (!data) {
    return (
       <div className="fixed top-20 left-4 bg-gray-500 text-white p-4 rounded-lg shadow-lg z-50">
          <h3 className="font-bold">DEBUG MODE</h3>
          <p>Status: No data received, but no error was caught.</p>
        </div>
    );
  }

  const { sliders, tours, posts, settings } = data;
  const publishedSliders = sliders.filter(s => s.isPublished);

  return (
    <>
      <div className="fixed top-20 left-4 bg-green-500 text-white p-4 rounded-lg shadow-lg z-50 max-w-sm max-h-96 overflow-auto">
          <h3 className="font-bold">DEBUG MODE: SUCCESS</h3>
          <p>Status: Data loaded successfully.</p>
          <pre className="mt-2 text-xs bg-green-700 p-2 rounded whitespace-pre-wrap">
              Sliders: {sliders.length} (Published: {publishedSliders.length}){'\n'}
              Tours: {tours.length}{'\n'}
              Posts: {posts.length}{'\n'}
              Settings found: {settings ? 'Yes' : 'No'}
          </pre>
      </div>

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
      <DreamTripAI dictionary={dictionary} lang={lang} settings={settings} />
      <DiscoverEgypt
        posts={posts.slice(0, 3)}
        dictionary={dictionary}
        lang={lang}
      />
    </>
  );
}
