
'use client';
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Locale, i18n } from "@/i18n-config";
import { Category, Post, Tour } from "@/lib/definitions";
import { useCurrency } from "@/context/CurrencyContext";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Calendar, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";

const HeroSection = ({ dictionary, lang }: { dictionary: any, lang: Locale }) => (
    <div className="relative bg-gray-50">
        <div className="container mx-auto px-4 py-16 md:py-24">
            <div className="grid md:grid-cols-2 gap-8 items-center">
                <div className="text-center md:text-left">
                    <p className="text-primary font-semibold uppercase tracking-wider">{dictionary.home.hero.subtitle}</p>
                    <h1 className="text-4xl md:text-6xl font-bold my-4 leading-tight">{dictionary.home.hero.title}</h1>
                    <div className="mt-8 flex w-full max-w-sm mx-auto md:mx-0 items-center space-x-2">
                        <Input type="search" placeholder={dictionary.home.hero.search_placeholder} />
                        <Button type="submit" className="bg-primary hover:bg-primary/90">{dictionary.home.hero.search_button}</Button>
                    </div>
                </div>
                <div className="relative h-64 md:h-[500px]">
                     <Image
                        src="https://picsum.photos/seed/traveler/600/700"
                        alt="Happy traveler"
                        fill
                        className="object-contain"
                        data-ai-hint="woman traveler sitting"
                    />
                </div>
            </div>
        </div>
    </div>
);

const FeaturedTours = ({ tours, dictionary, lang }: { tours: Tour[], dictionary: any, lang: Locale }) => {
    const { currency } = useCurrency();
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat(lang, {
        style: 'currency',
        currency: currency.toUpperCase(),
        }).format(price);
    };

    return (
        <div className="py-16 bg-white">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl font-bold text-center mb-2">{dictionary.home.featured_tours.title}</h2>
                <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10">{dictionary.home.featured_tours.description}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {tours.map((tour) => (
                        <Card key={tour.id} className="overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300 flex flex-col">
                           <CardHeader className="p-0">
                             <div className="relative h-60 w-full">
                                <Image
                                    src={tour.featuredImage || `https://picsum.photos/seed/${tour.id}/600/400`}
                                    alt={tour.title?.[lang] || 'Tour image'}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                           </CardHeader>
                            <CardContent className="p-6 flex-grow">
                                <CardTitle className="text-xl mb-3">{tour.title?.[lang]}</CardTitle>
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
                                     {typeof tour.price?.[currency] === 'number' ? (
                                        <p className="text-xl font-bold text-primary">{formatPrice(tour.price[currency]!)}</p>
                                    ) : <p></p>}
                                    <Button asChild variant="outline" className="border-accent text-accent hover:bg-accent hover:text-white">
                                        <Link href={`/${lang}/tours/${tour.slug}`}>{dictionary.tour.view_details}</Link>
                                    </Button>
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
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

const DreamTrip = ({ dictionary, lang }: { dictionary: any, lang: Locale }) => (
    <div className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                    <h2 className="text-3xl font-bold mb-4">{dictionary.home.dream_trip.title}</h2>
                    <div className="w-16 h-1 bg-accent mb-6"></div>
                    <p className="text-muted-foreground mb-8">{dictionary.home.dream_trip.description}</p>
                    <Button asChild variant="outline" size="lg" className="border-accent text-accent hover:bg-accent hover:text-white">
                        <Link href={`/${lang}/contact`}>{dictionary.home.dream_trip.cta_button}</Link>
                    </Button>
                </div>
                 <div className="relative h-60 md:h-80">
                    <Image
                        src="https://egittoculturatravel.com/wp-content/uploads/2025/03/Logo-ICON.png"
                        alt="Egitto Cultura Travel Logo"
                        fill
                        className="object-contain"
                    />
                </div>
            </div>
        </div>
    </div>
);

const Activities = ({ categories, dictionary, lang }: { categories: Category[], dictionary: any, lang: Locale }) => (
    <div className="relative py-20 bg-gray-800 text-white">
         <Image src="https://picsum.photos/seed/desert-wave/1920/1080" alt="Desert background" fill className="object-cover opacity-10" data-ai-hint="desert wave" />
         <div className="relative container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">{dictionary.home.activities.title}</h2>
            <p className="max-w-2xl mx-auto mb-10">{dictionary.home.activities.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {categories.slice(0, 4).map(cat => (
                     <div key={cat.id} className="relative rounded-lg overflow-hidden h-64 group">
                        <Image src={`https://picsum.photos/seed/${cat.id}/400/600`} alt={cat.name[lang] || ''} fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                        <div className="absolute bottom-0 left-0 p-4">
                            <h3 className="font-bold text-lg">{cat.name[lang]}</h3>
                        </div>
                    </div>
                ))}
            </div>
         </div>
    </div>
)

const Prepare = ({ dictionary, lang }: { dictionary: any, lang: Locale }) => (
    <div className="relative py-20 bg-white">
        <Image src="https://picsum.photos/seed/desert-bg/1920/1080" alt="Desert background" fill className="object-cover opacity-5" data-ai-hint="desert landscape" />
        <div className="relative container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4 text-primary">{dictionary.home.prepare.title}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8">{dictionary.home.prepare.description}</p>
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-white">
                <Link href={`/${lang}/tours`}>{dictionary.home.prepare.cta_button}</Link>
            </Button>
        </div>
    </div>
)

const DiscoverEgypt = ({ posts, dictionary, lang }: { posts: Post[], dictionary: any, lang: Locale }) => (
    <div className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-2">{dictionary.home.discover.title}</h2>
            <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-10">{dictionary.home.discover.description}</p>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {posts.map(post => (
                    <Card key={post.id} className="overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300">
                        <div className="relative h-56 w-full">
                             <Image src={post.featuredImage || `https://picsum.photos/seed/${post.id}/600/400`} alt={post.title[lang] || ''} fill className="object-cover" />
                             <div className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs font-semibold px-2 py-1 rounded">
                                {new Date(post.createdAt || Date.now()).toLocaleDateString(lang, { year: 'numeric', month: 'short', day: 'numeric' })}
                             </div>
                        </div>
                        <CardContent className="p-6">
                            <h3 className="font-bold text-lg mb-2">{post.title[lang]}</h3>
                            <p className="text-muted-foreground text-sm mb-4 line-clamp-3">{post.content[lang]}</p>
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


export default function ClientHomePage({ tours, posts, categories, dictionary }: { tours: Tour[], posts: Post[], categories: Category[], dictionary: any }) {
  const params = useParams();
  const lang = (params.lang || i18n.defaultLocale) as Locale;

  return (
    <>
      <HeroSection dictionary={dictionary} lang={lang} />
      <FeaturedTours tours={tours} dictionary={dictionary} lang={lang} />
      <DreamTrip dictionary={dictionary} lang={lang} />
      <Activities categories={categories} dictionary={dictionary} lang={lang} />
      <Prepare dictionary={dictionary} lang={lang} />
      <DiscoverEgypt posts={posts} dictionary={dictionary} lang={lang} />
    </>
  );
}

    