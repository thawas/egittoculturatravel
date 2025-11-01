

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getContentItem } from '@/lib/data';
import { Award, Globe, Heart } from 'lucide-react';

export const metadata = {
    title: 'About EgittoCultura | Our Story & Mission',
    description: 'Learn about the passionate team behind EgittoCultura and our mission to provide authentic, unforgettable travel experiences in Egypt.',
};

export default async function AboutPage() {
    const heroImage = await getContentItem('about-hero-image');
    const missionImage = await getContentItem('about-mission-image');

    return (
        <div className="bg-background text-foreground">
            {/* Hero Section */}
            <section className="relative h-[50vh] min-h-[300px] w-full flex items-center justify-center text-center">
                <Image
                    src={heroImage.value}
                    alt="Team of EgittoCultura guides in Egypt"
                    fill
                    className="object-cover"
                    priority
                    data-ai-hint="Nile felucca"
                />
                <div className="absolute inset-0 bg-primary/75" />
                <div className="relative z-10 p-4">
                    <h1 className="text-4xl font-bold tracking-tight text-primary-foreground sm:text-5xl lg:text-6xl">
                        Our Passion for Egypt
                    </h1>
                    <p className="mt-4 max-w-2xl text-lg text-primary-foreground/80">
                        Sharing the magic of our homeland, one journey at a time.
                    </p>
                </div>
            </section>

            {/* Mission Section */}
            <section className="py-16 lg:py-24">
                <div className="container mx-auto px-4">
                    <div className="grid items-center gap-12 md:grid-cols-2">
                        <div>
                            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Our Mission</h2>
                            <p className="mt-4 text-lg text-muted-foreground">
                                At EgittoCultura, we are more than just a travel company; we are storytellers, historians, and passionate explorers dedicated to revealing the true essence of Egypt. Our mission is to move beyond the typical tourist trails and connect our guests with the rich culture, the monumental history, and the warm, welcoming people of this timeless land.
                            </p>
                            <p className="mt-4 text-lg text-muted-foreground">
                                We believe in responsible, sustainable tourism that benefits local communities. Every tour is an opportunity to create authentic connections, whether it's sharing a meal with a local family, learning a craft from a village artisan, or simply watching the sun set over the Nile from the deck of a traditional felucca. We handle every detail, ensuring your adventure is seamless, safe, and unforgettable.
                            </p>
                        </div>
                        <div className="relative h-96 w-full rounded-lg overflow-hidden shadow-lg">
                             <Image
                                src={missionImage.value}
                                alt="Local artisan in Egypt"
                                fill
                                className="object-cover"
                                data-ai-hint="Egyptian market"
                                loading="lazy"
                            />
                        </div>
                    </div>
                </div>
            </section>
            
            {/* Why Choose Us Section */}
            <section className="bg-muted py-16 lg:py-24">
                <div className="container mx-auto px-4">
                    <div className="text-center">
                        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Why Journey With Us?</h2>
                        <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
                            We pour our hearts into crafting experiences that are as unique as our travelers.
                        </p>
                    </div>
                    <div className="mt-12 grid gap-8 sm:grid-cols-1 md:grid-cols-3">
                        <div className="text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Award className="h-8 w-8" />
                            </div>
                            <h3 className="mt-6 text-xl font-semibold">Local Expertise</h3>
                            <p className="mt-2 text-muted-foreground">
                                Our guides aren't just licensed Egyptologists; they're locals who share personal stories and hidden gems you won't find in guidebooks.
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Heart className="h-8 w-8" />
                            </div>
                            <h3 className="mt-6 text-xl font-semibold">Personalized & Authentic</h3>
                            <p className="mt-2 text-muted-foreground">
                                We curate small-group tours that prioritize genuine interactions and flexibility, ensuring your trip feels like your own unique adventure.
                            </p>
                        </div>
                        <div className="text-center">
                             <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Globe className="h-8 w-8" />
                            </div>
                            <h3 className="mt-6 text-xl font-semibold">Sustainable Travel</h3>
                            <p className="mt-2 text-muted-foreground">
                                We are committed to responsible tourism, supporting local communities and preserving Egypt's cultural and natural heritage for generations to come.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

             {/* Call to Action Section */}
            <section className="py-16 lg:py-24 text-center">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Let's Begin Your Egyptian Story</h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                        Ready to explore the wonders of ancient and modern Egypt? Browse our tours or get in touch to plan your custom itinerary.
                    </p>
                    <div className="mt-8 flex justify-center gap-4">
                        <Button asChild size="lg">
                            <Link href="/tours">Explore Our Tours</Link>
                        </Button>
                        <Button asChild size="lg" variant="outline">
                            <Link href="/contact">Contact Us</Link>
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    );
}
