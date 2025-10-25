import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getTours, getTestimonials } from '@/lib/data';
import TourCard from '@/components/TourCard';
import TestimonialCarousel from '@/components/TestimonialCarousel';
import { ArrowRight, Sparkles } from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';

export default async function Home() {
  const featuredTours = (await getTours()).slice(0, 3);
  const testimonials = await getTestimonials();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[400px] w-full">
        <Image
          src={placeholderImages.hero.src}
          alt={placeholderImages.hero.alt}
          fill
          className="object-cover"
          priority
          data-ai-hint="travel landscape"
          loading="eager"
        />
        <div className="absolute inset-0 bg-primary/60" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center text-center text-primary-foreground">
          <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-6xl">
            Unforgettable Journeys Start Here
          </h1>
          <p className="max-w-2xl text-lg text-primary-foreground/80 md:text-xl">
            Discover curated travel experiences that you will remember for a lifetime.
          </p>
          <Button asChild size="lg" className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90">
            <Link href="/tours">
              Explore Tours <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Featured Tours Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Featured Tours</h2>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              Handpicked adventures that promise excitement and discovery at every turn.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {featuredTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
          <div className="mt-12 text-center">
            <Button asChild variant="outline">
              <Link href="/tours">View All Tours</Link>
            </Button>
          </div>
        </div>
      </section>

        {/* AI Trip Planner Section */}
        <section className="bg-primary/5 py-16 lg:py-24">
            <div className="container mx-auto px-4 text-center">
                 <Sparkles className="h-12 w-12 mx-auto text-accent mb-4" />
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Let AI Plan Your Perfect Trip</h2>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                    Tell us your interests, and our smart AI will generate a customized itinerary just for you.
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
      <section className="bg-muted py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">What Our Travelers Say</h2>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              Real stories from our adventurous clients.
            </p>
          </div>
          <div className="mt-12">
            <TestimonialCarousel testimonials={testimonials} />
          </div>
        </div>
      </section>

       {/* About Us Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Crafting Your Perfect Getaway</h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        At TourVista, we believe travel is more than just visiting a new place; it's about creating lasting memories. Our team of expert guides and travel planners are passionate about crafting unique itineraries that cater to your interests, ensuring every trip is a personal adventure. From hidden gems to iconic landmarks, we handle the details so you can immerse yourself in the experience.
                    </p>
                    <Button asChild size="lg" className="mt-8">
                        <Link href="/contact">Get In Touch</Link>
                    </Button>
                </div>
                <div className="relative h-80 w-full rounded-lg overflow-hidden shadow-lg">
                    <Image
                        src={placeholderImages.about.src}
                        alt={placeholderImages.about.alt}
                        fill
                        className="object-cover"
                        data-ai-hint="team planning"
                        loading="lazy"
                    />
                </div>
            </div>
        </div>
      </section>
    </div>
  );
}
