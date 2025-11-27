
import Image from 'next/image';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { getLocalizationsClient } from '@/lib/client-data';
import { notFound } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import ReactMarkdown from 'react-markdown';
import { getDoc, doc } from 'firebase/firestore';
import { firestore } from '@/firebase/client';
import { mapDocToData } from '@/lib/utils';
import { Content } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

async function getPageContent(lang: Locale) {
    const keys = [
        'about-hero-title',
        'about-hero-subtitle',
        'about-hero-image',
        'about-mission-title',
        'about-mission-text-1',
        'about-mission-text-2',
        'about-mission-image',
        'about-expertise-title',
        'about-expertise-text',
        'about-cta-title',
        'about-cta-subtitle'
    ];

    try {
        const contentDocs = await Promise.all(
            keys.map(key => getDoc(doc(firestore, 'content', key)))
        );
        
        const contentData: { [key: string]: any } = {};

        contentDocs.forEach((docSnap) => {
            if (docSnap.exists()) {
                const docData = mapDocToData<Content>(docSnap as any);
                const key = docData.id.replace(/-/g, '_');
                contentData[key] = docData.value[lang] || docData.value['en'] || '';
            } else {
                const key = docSnap.id.replace(/-/g, '_');
                contentData[key] = ''; // Set empty string if doc doesn't exist
            }
        });
        
        return contentData;

    } catch (error) {
        console.error("Failed to fetch about page content", error);
        return null;
    }
}


export default async function AboutPage({ params: { lang } }: { params: { lang: Locale } }) {
    const content = await getPageContent(lang);
    const dictionary = await getDictionary(lang);

    if (!content) {
        return (
            <div className="container mx-auto py-12 px-4 text-center">
                <p>The about page content could not be loaded.</p>
                <p>Please check the console for errors and ensure content documents exist in Firestore.</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-16 py-12">
            {/* Hero Section */}
            <section className="container mx-auto px-4">
                 <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="prose dark:prose-invert max-w-full">
                        <p className="text-primary font-semibold">{content.about_hero_subtitle}</p>
                        <h1>{content.about_hero_title}</h1>
                    </div>
                    {content.about_hero_image && (
                         <div className="relative h-96 rounded-lg overflow-hidden shadow-lg">
                            <Image
                                src={content.about_hero_image}
                                alt={content.about_hero_title || "About us hero image"}
                                fill
                                className="object-cover"
                                data-ai-hint="team smiling"
                            />
                        </div>
                    )}
                </div>
            </section>

             {/* Mission Section */}
            <section className="bg-muted py-16">
                 <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                         {content.about_mission_image && (
                            <div className="relative h-96 rounded-lg overflow-hidden shadow-lg order-last md:order-first">
                                <Image
                                    src={content.about_mission_image}
                                    alt={content.about_mission_title || "Our mission image"}
                                    fill
                                    className="object-cover"
                                    data-ai-hint="happy travelers"
                                />
                            </div>
                        )}
                        <div className="prose dark:prose-invert max-w-full">
                             <h2>{content.about_mission_title}</h2>
                            {content.about_mission_text_1 && <ReactMarkdown>{content.about_mission_text_1}</ReactMarkdown>}
                             {content.about_mission_text_2 && <ReactMarkdown>{content.about_mission_text_2}</ReactMarkdown>}
                        </div>
                    </div>
                </div>
            </section>

            {/* Expertise Section */}
            <section className="container mx-auto px-4">
                <div className="text-center max-w-3xl mx-auto">
                    <h2 className="text-3xl font-bold">{content.about_expertise_title}</h2>
                    <div className="prose dark:prose-invert max-w-full mx-auto mt-4">
                        <ReactMarkdown>{content.about_expertise_text}</ReactMarkdown>
                    </div>
                </div>
            </section>

             {/* CTA Section */}
            <section className="bg-primary text-primary-foreground py-16">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="text-3xl font-bold">{content.about_cta_title}</h2>
                    <p className="mt-2 text-lg max-w-2xl mx-auto">{content.about_cta_subtitle}</p>
                    <div className="mt-8">
                       <Button asChild variant="secondary" size="lg">
                            <Link href={`/${lang}/tours`}>{dictionary.navigation.tours}</Link>
                        </Button>
                    </div>
                </div>
            </section>

        </div>
    );
}
