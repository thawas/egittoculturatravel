
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getContentItem } from '@/lib/data';
import { Award, Globe, Heart } from 'lucide-react';
import { Locale } from '@/i18n-config';
import placeholderImages from '@/lib/placeholder-images.json';
import { getTranslatedValue } from '@/lib/utils';
import { getDictionary } from '@/get-dictionary';


export async function generateMetadata({ params: { lang } }: { params: { lang: Locale } }) {
    const dictionary = await getDictionary(lang);
    const t = dictionary.about;
    return {
        title: `${t.hero_title} | EgittoCultura`,
        description: t.hero_subtitle,
    };
}

export default async function AboutPage({ params: { lang } }: { params: { lang: Locale } }) {
    const dictionary = await getDictionary(lang);
    const t = dictionary.about;

    // Fetch dynamic content
    const aboutHeroImage = await getContentItem('about-hero-image');
    const aboutMissionImage = await getContentItem('about-mission-image');
    
    const heroImageSrc = getTranslatedValue(aboutHeroImage.value, lang) || placeholderImages.aboutHero.src;
    const missionImageSrc = getTranslatedValue(aboutMissionImage.value, lang) || placeholderImages.aboutMission.src;

    return (
        <div className="bg-background text-foreground">
            {/* Hero Section */}
            <section className="relative h-[50vh] min-h-[300px] w-full flex items-center justify-center text-center">
                <Image
                    src={heroImageSrc || placeholderImages.aboutHero.src}
                    alt={t.hero_title}
                    fill
                    className="object-cover"
                    priority
                    data-ai-hint="Nile felucca"
                />
                <div className="absolute inset-0 bg-primary/75" />
                <div className="relative z-10 p-4">
                    <h1 className="text-4xl font-bold tracking-tight text-primary-foreground sm:text-5xl lg:text-6xl">
                        {t.hero_title}
                    </h1>
                    <p className="mt-4 max-w-2xl text-lg text-primary-foreground/80">
                        {t.hero_subtitle}
                    </p>
                </div>
            </section>

            {/* Mission Section */}
            <section className="py-16 lg:py-24">
                <div className="container mx-auto px-4">
                    <div className="grid items-center gap-12 md:grid-cols-2">
                        <div>
                            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.mission_title}</h2>
                            <p className="mt-4 text-lg text-muted-foreground">
                                {t.mission_text_1}
                            </p>
                            <p className="mt-4 text-lg text-muted-foreground">
                                {t.mission_text_2}
                            </p>
                        </div>
                        <div className="relative h-96 w-full rounded-lg overflow-hidden shadow-lg">
                             <Image
                                src={missionImageSrc || placeholderImages.aboutMission.src}
                                alt={t.mission_title}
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
                        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.why_us_title}</h2>
                        <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
                           {t.why_us_subtitle}
                        </p>
                    </div>
                    <div className="mt-12 grid gap-8 sm:grid-cols-1 md:grid-cols-3">
                        <div className="text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Award className="h-8 w-8" />
                            </div>
                            <h3 className="mt-6 text-xl font-semibold">{t.expertise_title}</h3>
                            <p className="mt-2 text-muted-foreground">
                                {t.expertise_text}
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Heart className="h-8 w-8" />
                            </div>
                            <h3 className="mt-6 text-xl font-semibold">{t.authentic_title}</h3>
                            <p className="mt-2 text-muted-foreground">
                                {t.authentic_text}
                            </p>
                        </div>
                        <div className="text-center">
                             <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Globe className="h-8 w-8" />
                            </div>
                            <h3 className="mt-6 text-xl font-semibold">{t.sustainable_title}</h3>
                            <p className="mt-2 text-muted-foreground">
                                {t.sustainable_text}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

             {/* Call to Action Section */}
            <section className="py-16 lg:py-24 text-center">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.cta_title}</h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                        {t.cta_subtitle}
                    </p>
                    <div className="mt-8 flex justify-center gap-4">
                        <Button asChild size="lg">
                            <Link href={`/${lang}/tours`}>{t.explore_our_tours}</Link>
                        </Button>
                        <Button asChild size="lg" variant="outline">
                            <Link href={`/${lang}/contact`}>{t.contact_us}</Link>
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    );
}
