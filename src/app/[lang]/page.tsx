
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getTours, getTestimonials, getSliders, getSiteSettings } from '@/lib/data';
import TourCard from '@/components/TourCard';
import TestimonialCarousel from '@/components/TestimonialCarousel';
import { ArrowRight, Sparkles } from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { cn } from '@/lib/utils';
import { getDictionary } from '@/get-dictionary';
import { Locale } from '@/i18n-config';
import { getTranslatedValue } from '@/lib/utils';


export async function generateMetadata({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);
  const settings = await getSiteSettings();
  const t = dictionary.homepage;

  return {
    title: `${settings.siteName} | ${t.hero_title}`,
    description: t.hero_subtitle,
    keywords: 'Egypt tours, travel Egypt, Pyramids, Nile cruise, Cairo, Luxor, Aswan',
    openGraph: {
        title: `${settings.siteName} | ${t.hero_title}`,
        description: t.hero_subtitle,
        images: [
            {
                url: settings.logoUrl || placeholderImages.hero.src,
                width: 1200,
                height: 630,
                alt: settings.siteName,
            },
        ],
    },
  };
}


export default async function Home({ params: { lang } }: { params: { lang: Locale } }) {
  const toursData = await getTours();
  const testimonialsData = await getTestimonials();
  const sliders = await getSliders();
  const dictionary = await getDictionary(lang);
  const settings = await getSiteSettings();
  const t = dictionary.homepage;
  
  const featuredTours = toursData.slice(0, 4).map(tour => ({
    id: tour.id,
    title: getTranslatedValue(tour.title, lang),
    description: getTranslatedValue(tour.description, lang),
    price: tour.price,
    duration_days: tour.duration_days,
    duration_nights: tour.duration_nights,
    imageUrl: tour.imageUrl,
    url: `/${lang}/tours/${tour.slug}`
  }));

  const testimonials = testimonialsData.map(testimonial => ({
    id: testimonial.id,
    authorName: getTranslatedValue(testimonial.authorName, lang),
    quote: getTranslatedValue(testimonial.quote, lang),
    isVisible: testimonial.isVisible,
  }));


  return (
    <div className="flex flex-col">
      {/* Hero Section */}
       <section className="relative w-full">
         {sliders.length > 0 ? (
            <Carousel className="w-full" opts={{ loop: true }}>
                <CarouselContent>
                {sliders.map((slide) => {
                    const title = getTranslatedValue(slide.title, lang);
                    const description = getTranslatedValue(slide.description, lang);
                    const buttonText = getTranslatedValue(slide.buttonText, lang);
                    const altText = getTranslatedValue(slide.altText, lang, title);
                    const url = slide.buttonUrl ? `/${lang}${slide.buttonUrl}` : `/${lang}/`;


                    return (
                        <CarouselItem key={slide.id}>
                        <div className="relative w-full aspect-[16/9]">
                            <Image
                                src={slide.imageUrl}
                                alt={altText}
                                fill
                                className="object-cover"
                                priority
                            />
                            <div 
                              className={cn("absolute inset-0")}
                              style={{ 
                                backgroundColor: slide.overlayColor || '#000000',
                                opacity: (slide.overlayOpacity ?? 20) / 100 
                              }}
                            />
                            <div className="relative z-10 flex h-full flex-col items-center justify-center text-center text-primary-foreground p-4">
                            <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-6xl">
                                {title}
                            </h1>
                            <p className="max-w-3xl text-lg text-primary-foreground/80 md:text-xl">
                                {description}
                            </p>
                            {slide.buttonText && slide.buttonUrl && (
                                <Button asChild size="lg" className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90">
                                <Link href={url}>
                                    {buttonText} <ArrowRight className="ml-2 h-5 w-5" />
                                </Link>
                                </Button>
                            )}
                            </div>
                        </div>
                        </CarouselItem>
                    )
                })}
                </CarouselContent>
                <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-20" />
                <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-20" />
          </Carousel>
         ) : (
            <div className="relative w-full aspect-[16/9]">
                 <Image
                    src={placeholderImages.hero.src}
                    alt={placeholderImages.hero.alt}
                    fill
                    className="object-cover"
                    priority
                    data-ai-hint="pyramids giza"
                    loading="eager"
                />
                <div className="absolute inset-0 bg-primary/70" />
                <div className="relative z-10 flex h-full flex-col items-center justify-center text-center text-primary-foreground">
                <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-6xl">
                    {t.hero_title}
                </h1>
                <p className="max-w-3xl text-lg text-primary-foreground/80 md:text-xl">
                    {t.hero_subtitle}
                </p>
                <Button asChild size="lg" className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90">
                    <Link href={`/${lang}/tours`}>
                    {t.explore_tours} <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
                </div>
            </div>
         )}
      </section>

      {/* Featured Tours Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.featured_tours_title}</h2>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              {t.featured_tours_subtitle}
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {featuredTours.map((tour) => (
                <TourCard
                  key={tour.id}
                  title={tour.title}
                  description={tour.description}
                  price={tour.price}
                  duration_days={tour.duration_days}
                  duration_nights={tour.duration_nights}
                  imageUrl={tour.imageUrl}
                  url={tour.url}
                  dictionary={dictionary.tour_card}
                />
            ))}
          </div>
          <div className="mt-12 text-center">
            <Button asChild variant="outline" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground">
              <Link href={`/${lang}/tours`}>{t.view_all_tours}</Link>
            </Button>
          </div>
        </div>
      </section>

        {/* AI Trip Planner Section */}
        <section className="bg-muted py-16 lg:py-24">
            <div className="container mx-auto px-4 text-center">
                 <Sparkles className="h-12 w-12 mx-auto text-accent mb-4" />
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.ai_planner_title}</h2>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                    {t.ai_planner_subtitle}
                </p>
                <Button asChild size="lg" className="mt-8">
                    <Link href={`/${lang}/plan`}>
                        {t.plan_my_trip}
                        <Sparkles className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
            </div>
        </section>

      {/* Testimonials Section */}
      <section className="py-16 lg:py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.testimonials_title}</h2>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              {t.testimonials_subtitle}
            </p>
          </div>
          <div className="mt-12">
            <TestimonialCarousel testimonials={testimonials} />
          </div>
        </div>
      </section>

       {/* About Us Section */}
      <section className="bg-muted py-16 lg:py-24">
        <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.about_us_title}</h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {t.about_us_subtitle}
                    </p>
                    <Button asChild size="lg" className="mt-8">
                        <Link href={`/${lang}/contact`}>{t.begin_your_journey}</Link>
                    </Button>
                </div>
                <div className="relative h-96 w-full rounded-lg overflow-hidden shadow-lg">
                    <Image
                        src={placeholderImages.about.src}
                        alt={placeholderImages.about.alt}
                        fill
                        className="object-cover"
                        data-ai-hint="nile felucca"
                        loading="lazy"
                    />
                </div>
            </div>
        </div>
      </section>
    </div>
  );
}
