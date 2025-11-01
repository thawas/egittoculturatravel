
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getTours, getTestimonials, getSliders } from '@/lib/data';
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
import MainLayout from './(main)/layout';
import { getSettings } from '@/lib/data';

// Wrap the page component with an async function to fetch settings for the layout
export default async function HomePageWrapper() {
  const settings = await getSettings();
  return (
    <MainLayout settings={settings}>
      <Home />
    </MainLayout>
  );
}

async function Home() {
  const featuredTours = (await getTours()).slice(0, 4);
  const testimonials = await getTestimonials();
  const sliders = await getSliders();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
       <section className="relative w-full h-[650px]">
         {sliders.length > 0 ? (
            <Carousel className="w-full h-full" opts={{ loop: true }}>
                <CarouselContent className="h-[650px]">
                {sliders.map((slide) => (
                    <CarouselItem key={slide.id} className="h-full">
                    <div className="relative w-full h-full">
                        <Image
                        src={slide.imageUrl}
                        alt={slide.title}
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
                            {slide.title}
                        </h1>
                        <p className="max-w-3xl text-lg text-primary-foreground/80 md:text-xl">
                            {slide.description}
                        </p>
                        {slide.buttonText && slide.buttonUrl && (
                            <Button asChild size="lg" className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90">
                            <Link href={slide.buttonUrl}>
                                {slide.buttonText} <ArrowRight className="ml-2 h-5 w-5" />
                            </Link>
                            </Button>
                        )}
                        </div>
                    </div>
                    </CarouselItem>
                ))}
                </CarouselContent>
                <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-20" />
                <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-20" />
          </Carousel>
         ) : (
            <div className="relative w-full h-full">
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
                    Experience the Soul of Egypt
                </h1>
                <p className="max-w-3xl text-lg text-primary-foreground/80 md:text-xl">
                    Discover 7000 years of history with our expertly guided tours. Your journey into the land of pharaohs begins here.
                </p>
                <Button asChild size="lg" className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90">
                    <Link href="/tours">
                    Explore Our Tours <ArrowRight className="ml-2 h-5 w-5" />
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
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Signature Journeys</h2>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              Handcrafted itineraries that unveil the magic of Egypt, from its ancient wonders to its vibrant culture.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {featuredTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
          <div className="mt-12 text-center">
            <Button asChild variant="outline" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground">
              <Link href="/tours">View All Tours</Link>
            </Button>
          </div>
        </div>
      </section>

        {/* AI Trip Planner Section */}
        <section className="bg-muted py-16 lg:py-24">
            <div className="container mx-auto px-4 text-center">
                 <Sparkles className="h-12 w-12 mx-auto text-accent mb-4" />
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Design Your Dream Egyptian Holiday</h2>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                    Our AI-powered planner crafts a personalized itinerary based on your interests. The magic of Egypt, tailored to you.
                </p>
                <Button asChild size="lg" className="mt-8">
                    <Link href="/plan">
                        Plan My Trip
                        <Sparkles className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
            </div>
        </section>

      {/* Testimonials Section */}
      <section className="py-16 lg:py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Stories from Our Travelers</h2>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              Hear from those who have journeyed with us into the heart of Egypt.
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
                    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Your Gateway to Authentic Egypt</h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        At EgittoCultura, we are more than just a travel company; we are storytellers, historians, and passionate explorers dedicated to revealing the true essence of Egypt. Our local experts craft immersive journeys that connect you with the culture, history, and people of this timeless land. We handle every detail, ensuring your adventure is seamless, safe, and unforgettable.
                    </p>
                    <Button asChild size="lg" className="mt-8">
                        <Link href="/contact">Begin Your Journey</Link>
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
