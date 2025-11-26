
'use client';
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { Locale } from "@/i18n-config";
import { Post, SiteSettings, Slider as SliderDef, Tour } from "@/lib/definitions";
import { Button } from "@/components/ui/button";
import { Bot } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/Slider";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import FeaturedTours from "./FeaturedTours";
import { getHomePageDataClient } from "@/lib/client-data";
import { useParams, useRouter } from 'next/navigation';
import { useToast } from "@/hooks/use-toast";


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

    return (
    <div className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                    <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                        <Bot className="h-8 w-8 text-primary" />
                        {settings?.aiTripTitle?.[lang] || dictionary.home.ai_trip.title}
                    </h2>
                    <div className="w-16 h-1 bg-accent mb-6"></div>
                    <p className="text-muted-foreground mb-8">{settings?.aiTripDescription?.[lang] || dictionary.home.ai_trip.description}</p>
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
                        const title = post.title?.[lang] || post.title?.['en'];
                        const content = post.content?.[lang] || post.content?.['en'];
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


interface ClientHomePageProps {
  dictionary: any;
}

export default function ClientHomePage({ dictionary }: ClientHomePageProps) {
  const [loading, setLoading] = useState(true);
  const [sliders, setSliders] = useState<SliderDef[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  
  const params = useParams();
  const lang = params.lang as Locale;
  
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { sliders, tours, posts, settings } = await getHomePageDataClient();
      setSliders(sliders.filter(s => s.isPublished));
      setTours(tours);
      setPosts(posts);
      setSettings(settings);
      setLoading(false);
    }
    fetchData();
  }, []);
  
  if (loading) {
    return <HomePageSkeleton />;
  }
  
  return (
    <>
      <Slider dictionary={dictionary} lang={lang} sliders={sliders} loading={loading} />
        <div className="py-16 bg-white">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl font-bold text-center mb-2">{dictionary.home.featured_tours.title}</h2>
                <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10">{dictionary.home.featured_tours.description}</p>
                {/* --- DEBUGGING START --- */}
                <pre className="bg-muted text-muted-foreground p-4 rounded-md my-4 text-xs overflow-auto">
                    {JSON.stringify({
                        message: "Debugging Tour Data on Homepage",
                        tourCount: tours.length,
                        tours: tours.map(t => ({ id: t.id, title: t.title?.en, isPublished: t.isPublished }))
                    }, null, 2)}
                </pre>
                {/* --- DEBUGGING END --- */}
                <FeaturedTours tours={tours.slice(0, 3)} dictionary={dictionary} lang={lang} />
                <div className="text-center mt-12">
                    <Button asChild variant="outline" size="lg">
                        <Link href={`/${lang}/tours`}>{dictionary.home.featured_tours.view_all_button}</Link>
                    </Button>
                </div>
            </div>
        </div>
      <DreamTripAI dictionary={dictionary} lang={lang} settings={settings} />
      <DiscoverEgypt posts={posts.slice(0, 3)} dictionary={dictionary} lang={lang} />
    </>
  );
}
