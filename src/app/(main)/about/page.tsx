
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
    const heroTitle = await getContentItem('about-hero-title');
    const heroSubtitle = await getContentItem('about-hero-subtitle');

    const missionImage = await getContentItem('about-mission-image');
    const missionTitle = await getContentItem('about-mission-title');
    const missionText1 = await getContentItem('about-mission-text-1');
    const missionText2 = await getContentItem('about-mission-text-2');

    const whyUsTitle = await getContentItem('about-why-us-title');
    const whyUsSubtitle = await getContentItem('about-why-us-subtitle');
    const expertiseTitle = await getContentItem('about-expertise-title');
    const expertiseText = await getContentItem('about-expertise-text');
    const authenticTitle = await getContentItem('about-authentic-title');
    const authenticText = await getContentItem('about-authentic-text');
    const sustainableTitle = await getContentItem('about-sustainable-title');
    const sustainableText = await getContentItem('about-sustainable-text');

    const ctaTitle = await getContentItem('about-cta-title');
    const ctaSubtitle = await getContentItem('about-cta-subtitle');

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
                        {heroTitle.value}
                    </h1>
                    <p className="mt-4 max-w-2xl text-lg text-primary-foreground/80">
                        {heroSubtitle.value}
                    </p>
                </div>
            </section>

            {/* Mission Section */}
            <section className="py-16 lg:py-24">
                <div className="container mx-auto px-4">
                    <div className="grid items-center gap-12 md:grid-cols-2">
                        <div>
                            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{missionTitle.value}</h2>
                            <p className="mt-4 text-lg text-muted-foreground">
                                {missionText1.value}
                            </p>
                            <p className="mt-4 text-lg text-muted-foreground">
                                {missionText2.value}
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
                        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{whyUsTitle.value}</h2>
                        <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
                           {whyUsSubtitle.value}
                        </p>
                    </div>
                    <div className="mt-12 grid gap-8 sm:grid-cols-1 md:grid-cols-3">
                        <div className="text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Award className="h-8 w-8" />
                            </div>
                            <h3 className="mt-6 text-xl font-semibold">{expertiseTitle.value}</h3>
                            <p className="mt-2 text-muted-foreground">
                                {expertiseText.value}
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Heart className="h-8 w-8" />
                            </div>
                            <h3 className="mt-6 text-xl font-semibold">{authenticTitle.value}</h3>
                            <p className="mt-2 text-muted-foreground">
                                {authenticText.value}
                            </p>
                        </div>
                        <div className="text-center">
                             <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Globe className="h-8 w-8" />
                            </div>
                            <h3 className="mt-6 text-xl font-semibold">{sustainableTitle.value}</h3>
                            <p className="mt-2 text-muted-foreground">
                                {sustainableText.value}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

             {/* Call to Action Section */}
            <section className="py-16 lg:py-24 text-center">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{ctaTitle.value}</h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                        {ctaSubtitle.value}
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
