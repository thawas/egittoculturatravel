
'use client';
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Locale, i18n } from "@/i18n-config";
import { Category, Post, Tour, SiteSettings, Slider as SliderDef } from "@/lib/definitions";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Bot } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/Slider";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { firestore } from '@/firebase/client';
import { collection, getDocs, doc, getDoc, query, where, orderBy, limit, DocumentSnapshot } from 'firebase/firestore';

function mapDocToData<T>(doc: DocumentSnapshot): T {
  const data = doc.data();
  const id = doc.id;
  return { ...data, id } as T;
}


const DreamTripAI = ({ dictionary, lang }: { dictionary: any, lang: Locale }) => {
    const [settings, setSettings] = useState<SiteSettings | null>(null);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const settingsDoc = await getDoc(doc(firestore, "settings/site"));
                if (settingsDoc.exists()) {
                    setSettings(settingsDoc.data() as SiteSettings);
                }
            } catch (error) {
                console.error("Failed to fetch settings for AI section:", error);
            }
        };
        fetchSettings();
    }, []);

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
                    <form className="space-y-4">
                        <Textarea placeholder={dictionary.home.ai_trip.placeholder} rows={4} />
                        <Button type="submit" size="lg" className="w-full">
                            {dictionary.home.ai_trip.cta_button}
                        </Button>
                    </form>
                </div>
                 <div className="relative h-80 md:h-96">
                    {settings?.aiTripImageUrl ? (
                        <Image
                            src={settings.aiTripImageUrl}
                            alt="AI helping plan a trip"
                            fill
                            className="object-contain"
                            data-ai-hint="robot planning travel"
                        />
                    ) : (
                        <Skeleton className="w-full h-full" />
                    )}
                </div>
            </div>
        </div>
    </div>
)};


const FeaturedTours = ({ tours, dictionary, lang, loading }: { tours: Tour[], dictionary: any, lang: Locale, loading: boolean }) => {
    const { getFormattedPrice } = useCurrency();
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        setHasMounted(true);
    }, []);

    if (loading) {
        return (
            <div className="py-16 bg-white">
                 <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-2">{dictionary.home.featured_tours.title}</h2>
                    <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10">{dictionary.home.featured_tours.description}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {Array.from({length: 3}).map((_, i) => (
                             <Card key={i} className="overflow-hidden shadow-lg flex flex-col">
                               <CardHeader className="p-0">
                                 <Skeleton className="h-60 w-full" />
                               </CardHeader>
                                <CardContent className="p-6 flex-grow">
                                    <Skeleton className="h-6 w-3/4 mb-3" />
                                    <Skeleton className="h-4 w-1/2" />
                                </CardContent>
                                 <CardFooter className="p-6 bg-gray-50/50">
                                    <div className="w-full flex justify-between items-center">
                                        <Skeleton className="h-7 w-24" />
                                        <Skeleton className="h-10 w-28" />
                                    </div>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                 </div>
            </div>
        )
    }
    
    return (
        <div className="py-16 bg-white">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl font-bold text-center mb-2">{dictionary.home.featured_tours.title}</h2>
                <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10">{dictionary.home.featured_tours.description}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {tours.map((tour) => {
                        const priceInfo = hasMounted ? getFormattedPrice(tour.price) : { price: null, hasPrice: false };
                        const tourTitle = tour.title?.[lang] || tour.title?.[i18n.defaultLocale];
                        const tourSlug = tour.slug?.[lang] || tour.slug?.[i18n.defaultLocale];
                        if (!tourSlug) return null;
                        const linkHref = `/${lang}/tours/${tourSlug}`;
                        return (
                            <Card key={tour.id} className="overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300 flex flex-col">
                               <CardHeader className="p-0">
                                 <Link href={linkHref} className="block relative h-60 w-full">
                                    <Image
                                        src={tour.imageUrl || `https://picsum.photos/seed/${tour.id}/600/400`}
                                        alt={tourTitle || 'Tour image'}
                                        fill
                                        className="object-cover"
                                    />
                                </Link>
                               </CardHeader>
                                <CardContent className="p-6 flex-grow">
                                    <Link href={linkHref}>
                                        <CardTitle className="text-xl mb-3 hover:text-primary transition-colors">{tourTitle}</CardTitle>
                                    </Link>
                                    <div className="flex items-center text-muted-foreground text-sm space-x-4">
                                         <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-accent" />
                                            <span>{tour.duration_days} {dictionary.tour.days}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-accent" />
                                            <span>{tour.duration_nights} {dictionary.tour.nights}</span>
                                        </div>
                                    </div>
                                </CardContent>
                                 <CardFooter className="p-6 bg-gray-50/50">
                                    <div className="w-full flex justify-between items-center">
                                        {hasMounted ? (
                                            priceInfo.hasPrice ? (
                                                <p className="text-xl font-bold text-primary">{priceInfo.price}</p>
                                            ) : (
                                                <p className="text-sm font-semibold text-secondary-foreground">{dictionary.tour.get_quote}</p>
                                            )
                                        ) : (
                                            <Skeleton className="h-7 w-24" />
                                        )}
                                        
                                        <Button asChild variant="outline" className="border-accent text-accent hover:bg-accent hover:text-white">
                                            <Link href={linkHref}>{dictionary.tour.view_details}</Link>
                                        </Button>
                                    </div>
                                </CardFooter>
                            </Card>
                        )
                    })}
                </div>
                <div className="text-center mt-12">
                    <Button asChild variant="outline" size="lg" className="border-accent text-accent hover:bg-accent hover:text-white">
                        <Link href={`/${lang}/tours`}>{dictionary.home.featured_tours.view_all_button}</Link>
                    </Button>
                </div>
            </div>
        </div>
    )
}

const DiscoverEgypt = ({ posts, dictionary, lang, loading }: { posts: Post[], dictionary: any, lang: Locale, loading: boolean }) => {
    
    if (loading) {
        return (
             <div className="py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-2">{dictionary.home.discover.title}</h2>
                    <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10">{dictionary.home.discover.description}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {Array.from({length: 3}).map((_, i) => (
                             <Card key={i} className="overflow-hidden shadow-sm">
                                <Skeleton className="h-56 w-full" />
                                <CardContent className="p-6">
                                    <Skeleton className="h-5 w-3/4 mb-2" />
                                    <Skeleton className="h-4 w-full mb-1" />
                                    <Skeleton className="h-4 w-full mb-4" />
                                    <Skeleton className="h-4 w-1/3" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="py-16 bg-gray-50">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl font-bold text-center mb-2">{dictionary.home.discover.title}</h2>
                <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10">{dictionary.home.discover.description}</p>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {posts.map(post => (
                        <Card key={post.id} className="overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300">
                            <div className="relative h-56 w-full">
                                 <Image src={post.featuredImage || `https://picsum.photos/seed/${post.id}/600/400`} alt={post.title?.[lang] || ''} fill className="object-cover" />
                                 <div className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs font-semibold px-2 py-1 rounded">
                                    {new Date(post.createdAt || Date.now()).toLocaleDateString(lang, { year: 'numeric', month: 'short', day: 'numeric' })}
                                 </div>
                            </div>
                            <CardContent className="p-6">
                                <h3 className="font-bold text-lg mb-2">{post.title?.[lang]}</h3>
                                <p className="text-muted-foreground text-sm mb-4 line-clamp-3">{post.content?.[lang]}</p>
                                 <div className="flex items-center text-primary font-semibold text-sm">
                                    <span>{dictionary.home.discover.read_more}</span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                 </div>
                  <div className="text-center mt-12">
                        <Button asChild variant="outline" size="lg" className="border-primary text-primary hover:bg-primary hover:text-white">
                            <Link href={`/${lang}/blog`}>{dictionary.home.discover.view_all_button}</Link>
                        </Button>
                    </div>
            </div>
        </div>
    )
}


export default function ClientHomePage({ dictionary, lang }: { dictionary: any, lang: Locale }) {
  const [tours, setTours] = useState<Tour[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [sliders, setSliders] = useState<SliderDef[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
        setLoading(true);
        try {
            const toursQuery = query(collection(firestore, 'tours'), limit(3));
            const postsQuery = query(collection(firestore, 'posts'), where('isPublished', '==', true), limit(3));
            const slidersQuery = query(collection(firestore, 'sliders'), orderBy('order'));

            const [toursSnapshot, postsSnapshot, slidersSnapshot] = await Promise.all([
                getDocs(toursQuery),
                getDocs(postsQuery),
                getDocs(slidersQuery)
            ]);

            console.log("[ClientHomePage] Fetched tours snapshot:", toursSnapshot.docs.length, "docs");
            const mappedTours = toursSnapshot.docs.map(doc => mapDocToData<Tour>(doc));
            console.log("[ClientHomePage] Mapped tours data:", mappedTours);
            setTours(mappedTours);

            setPosts(postsSnapshot.docs.map(doc => mapDocToData<Post>(doc)));
            setSliders(slidersSnapshot.docs.map(doc => mapDocToData<SliderDef>(doc)));
            
        } catch (error) {
            console.error("Failed to fetch homepage data on client:", error);
        } finally {
            setLoading(false);
        }
    }
    fetchData();
  }, []);

  return (
    <>
      <Slider dictionary={dictionary} lang={lang} sliders={sliders} loading={loading} />
      <FeaturedTours tours={tours} dictionary={dictionary} lang={lang} loading={loading} />
      <DreamTripAI dictionary={dictionary} lang={lang} />
      <DiscoverEgypt posts={posts} dictionary={dictionary} lang={lang} loading={loading} />
    </>
  );
}
