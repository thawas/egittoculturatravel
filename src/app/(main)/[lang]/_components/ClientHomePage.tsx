'use client';
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { Locale } from "@/i18n-config";
import { Post, SiteSettings, Slider as SliderDef, Tour } from "@/lib/definitions";
import { Button } from "@/components/ui/button";
import { Bot } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/Slider";
import { useEffect, useState } from "react";
import { getSiteSettingsClient } from "@/lib/client-data";

const DreamTripAI = ({ dictionary, lang }: { dictionary: any, lang: Locale }) => {
    const [settings, setSettings] = useState<SiteSettings | null>(null);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const settingsData = await getSiteSettingsClient();
                setSettings(settingsData);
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

interface ClientHomePageProps {
  dictionary: any;
  lang: Locale;
  sliders: SliderDef[];
  posts: Post[];
  loading: boolean;
}

export default function ClientHomePage({ dictionary, lang, sliders, posts, loading }: ClientHomePageProps) {
  return (
    <>
      <Slider dictionary={dictionary} lang={lang} sliders={sliders} loading={loading} />
      {/* FeaturedTours is now rendered by the parent Server Component */}
      <DreamTripAI dictionary={dictionary} lang={lang} />
      <DiscoverEgypt posts={posts} dictionary={dictionary} lang={lang} />
    </>
  );
}
