
import Image from 'next/image';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { getDoc, doc } from 'firebase/firestore';
import { firestore } from '@/firebase/client';
import { mapDocToData } from '@/lib/utils';
import { Content } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { Award, Target, Users, Heart } from 'lucide-react';


interface AboutPageContent {
  heroTitle?: string;
  heroSubtitle?: string;
  heroImageUrl?: string;
  missionTitle?: string;
  missionText?: string;
  missionImageUrl?: string;
  whyChooseUsTitle?: string;
  whyChooseUsPoints?: { title: string; description: string; icon: string }[];
  founderTitle?: string;
  founderName?: string;
  founderText?: string;
  founderImageUrl?: string;
  ctaTitle?: string;
  ctaSubtitle?: string;
}

const icons: { [key: string]: React.ElementType } = {
  Award,
  Target,
  Users,
  Heart,
};

async function getPageContent(lang: Locale): Promise<AboutPageContent | null> {
    const docRef = doc(firestore, 'content', 'about-us-page');
    try {
        const docSnap = await getDoc(docRef);
        if (!docSnap.exists()) {
            console.error("About page content document ('about-us-page') not found.");
            return null;
        }

        const data = mapDocToData<Content>(docSnap as any).value;
        const content = data[lang] || data['en'];
        if (!content) return null;
        
        const sections = content.split('---');
        const parsedContent: AboutPageContent = {
            whyChooseUsPoints: []
        };
        
        sections.forEach(section => {
            const [key, ...valueParts] = section.trim().split(':');
            const value = valueParts.join(':').trim();

            switch (key.trim()) {
                case 'heroTitle':
                    parsedContent.heroTitle = value;
                    break;
                case 'heroSubtitle':
                    parsedContent.heroSubtitle = value;
                    break;
                case 'heroImageUrl':
                    parsedContent.heroImageUrl = value;
                    break;
                case 'missionTitle':
                    parsedContent.missionTitle = value;
                    break;
                case 'missionText':
                    parsedContent.missionText = value;
                    break;
                case 'missionImageUrl':
                    parsedContent.missionImageUrl = value;
                    break;
                case 'whyChooseUsTitle':
                    parsedContent.whyChooseUsTitle = value;
                    break;
                case 'whyChooseUsPoint1': {
                    const [title, description, icon] = value.split('|').map(s => s.trim());
                    parsedContent.whyChooseUsPoints?.push({ title, description, icon });
                    break;
                }
                case 'whyChooseUsPoint2': {
                    const [title, description, icon] = value.split('|').map(s => s.trim());
                    parsedContent.whyChooseUsPoints?.push({ title, description, icon });
                    break;
                }
                 case 'whyChooseUsPoint3': {
                    const [title, description, icon] = value.split('|').map(s => s.trim());
                    parsedContent.whyChooseUsPoints?.push({ title, description, icon });
                    break;
                }
                 case 'whyChooseUsPoint4': {
                    const [title, description, icon] = value.split('|').map(s => s.trim());
                    parsedContent.whyChooseUsPoints?.push({ title, description, icon });
                    break;
                }
                case 'founderTitle':
                    parsedContent.founderTitle = value;
                    break;
                case 'founderName':
                    parsedContent.founderName = value;
                    break;
                case 'founderText':
                    parsedContent.founderText = value;
                    break;
                case 'founderImageUrl':
                    parsedContent.founderImageUrl = value;
                    break;
                case 'ctaTitle':
                    parsedContent.ctaTitle = value;
                    break;
                case 'ctaSubtitle':
                    parsedContent.ctaSubtitle = value;
                    break;
            }
        });
        
        return parsedContent;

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
                <p>Please check the console for errors and ensure the 'about-us-page' content document exists in Firestore.</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-16 lg:space-y-24 py-12">
            {/* Hero Section */}
            <section className="container mx-auto px-4">
                 <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="prose dark:prose-invert max-w-full">
                        <p className="text-primary font-semibold">{content.heroSubtitle || "Our Journey"}</p>
                        <h1>{content.heroTitle || "Crafting Unforgettable Egyptian Adventures"}</h1>
                    </div>
                    {content.heroImageUrl && (
                         <div className="relative h-96 rounded-lg overflow-hidden shadow-lg">
                            <Image
                                src={content.heroImageUrl}
                                alt={content.heroTitle || "About us hero image"}
                                fill
                                className="object-cover"
                                data-ai-hint="team smiling egypt"
                            />
                        </div>
                    )}
                </div>
            </section>

             {/* Mission Section */}
            <section className="bg-muted py-16 lg:py-24">
                 <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                         {content.missionImageUrl && (
                            <div className="relative h-96 rounded-lg overflow-hidden shadow-lg order-last md:order-first">
                                <Image
                                    src={content.missionImageUrl}
                                    alt={content.missionTitle || "Our mission image"}
                                    fill
                                    className="object-cover"
                                    data-ai-hint="happy travelers egypt"
                                />
                            </div>
                        )}
                        <div className="prose dark:prose-invert max-w-full">
                             <h2>{content.missionTitle || "Our Mission"}</h2>
                            {content.missionText && <ReactMarkdown>{content.missionText}</ReactMarkdown>}
                        </div>
                    </div>
                </div>
            </section>
            
             {/* Why Choose Us Section */}
            {content.whyChooseUsTitle && content.whyChooseUsPoints && (
                <section className="container mx-auto px-4">
                    <div className="text-center max-w-3xl mx-auto">
                        <h2 className="text-3xl font-bold">{content.whyChooseUsTitle}</h2>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
                        {content.whyChooseUsPoints.map((point, index) => {
                            const Icon = icons[point.icon] || Heart;
                            return (
                                <div key={index} className="text-center p-6 bg-card rounded-lg shadow-sm border">
                                    <div className="flex justify-center mb-4">
                                        <div className="bg-primary/10 text-primary p-3 rounded-full">
                                            <Icon className="h-8 w-8" />
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">{point.title}</h3>
                                    <p className="text-muted-foreground">{point.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Meet the Founder Section */}
            {content.founderTitle && (
                <section className="bg-muted py-16 lg:py-24">
                    <div className="container mx-auto px-4">
                        <div className="grid md:grid-cols-3 gap-12 items-center">
                            <div className="md:col-span-2 prose dark:prose-invert max-w-full">
                                <h2>{content.founderTitle}</h2>
                                {content.founderText && <ReactMarkdown>{content.founderText}</ReactMarkdown>}
                            </div>
                            {content.founderImageUrl && (
                                <div className="flex flex-col items-center text-center">
                                    <div className="relative h-48 w-48 rounded-full overflow-hidden shadow-lg mb-4">
                                        <Image
                                            src={content.founderImageUrl}
                                            alt={content.founderName || "Founder"}
                                            fill
                                            className="object-cover"
                                            data-ai-hint="portrait professional"
                                        />
                                    </div>
                                    <h4 className="text-lg font-bold">{content.founderName}</h4>
                                    <p className="text-sm text-muted-foreground">Founder & CEO</p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}


             {/* CTA Section */}
            <section className="bg-primary text-primary-foreground py-16">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="text-3xl font-bold">{content.ctaTitle || "Ready for Your Adventure?"}</h2>
                    <p className="mt-2 text-lg max-w-2xl mx-auto">{content.ctaSubtitle || "Let's start planning your unforgettable journey through Egypt."}</p>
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

    